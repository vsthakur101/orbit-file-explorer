import fs from "node:fs/promises";
import path from "node:path";
import { getDb } from "@/lib/db/client";
import { classify } from "@/lib/fs/classify";
import { emitEvent } from "@/lib/watcher/bus";

const BATCH_SIZE = 500;
const PROGRESS_INTERVAL_MS = 250;

type FileRow = [
  string, // path
  string, // parent_path
  string, // name
  string | null, // extension
  string, // kind
  number, // is_dir
  number, // size_bytes
  number, // allocated_bytes
  string, // created_at
  string, // modified_at
  string, // accessed_at
  string, // scan_root
];

interface ScanResult {
  sizeBytes: number;
  fileCount: number;
}

// Guards against starting a second scan of the same root while one is
// already running. Different roots can scan concurrently.
const activeScans = new Set<string>();

export function isScanRunning(rootPath: string): boolean {
  return activeScans.has(rootPath);
}

/** Kicks off a scan in the background and returns immediately with its id;
 *  progress streams over the existing /api/events SSE channel. */
export async function startScan(rootPath: string): Promise<number> {
  if (activeScans.has(rootPath)) {
    throw new Error("A scan of this folder is already running");
  }
  const db = getDb();
  const startedAt = new Date().toISOString();
  const info = db
    .prepare(`INSERT INTO scan_runs (root_path, started_at, files_scanned, status) VALUES (?, ?, 0, 'running')`)
    .run(rootPath, startedAt);
  const scanId = Number(info.lastInsertRowid);

  activeScans.add(rootPath);
  // Drop any rows from a previous scan of this exact root so removed files
  // don't linger in the summary.
  db.prepare(`DELETE FROM files WHERE scan_root = ?`).run(rootPath);

  emitEvent({ type: "scan-started", scanId, rootPath });

  runWalk(rootPath, scanId)
    .catch((err: unknown) => {
      const message = err instanceof Error ? err.message : "Scan failed";
      console.error("[orbit] scan failed", err);
      db.prepare(`UPDATE scan_runs SET status = 'failed', finished_at = ? WHERE id = ?`).run(
        new Date().toISOString(),
        scanId,
      );
      emitEvent({ type: "scan-failed", scanId, rootPath, error: message });
    })
    .finally(() => {
      activeScans.delete(rootPath);
    });

  return scanId;
}

async function runWalk(rootPath: string, scanId: number) {
  const db = getDb();
  let filesScanned = 0;
  let lastProgressEmit = 0;
  let batch: FileRow[] = [];

  const insertStmt = db.prepare(`
    INSERT INTO files (path, parent_path, name, extension, kind, is_dir, size_bytes, allocated_bytes, created_at, modified_at, accessed_at, scan_root)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(path) DO UPDATE SET
      parent_path = excluded.parent_path, name = excluded.name, extension = excluded.extension,
      kind = excluded.kind, is_dir = excluded.is_dir, size_bytes = excluded.size_bytes,
      allocated_bytes = excluded.allocated_bytes, created_at = excluded.created_at,
      modified_at = excluded.modified_at, accessed_at = excluded.accessed_at, scan_root = excluded.scan_root
  `);

  function flush() {
    if (batch.length === 0) return;
    db.exec("BEGIN");
    try {
      for (const row of batch) insertStmt.run(...row);
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
    batch = [];
  }

  // Sequential, depth-first, post-order so a directory's size is the sum of
  // its already-computed children. Never follows symlinks — avoids cycles
  // and keeps the walk inside rootPath. Simple and synchronous-per-entry by
  // design (docs/ARCHITECTURE.md §5): move to a worker_thread only if a real
  // scan proves slow enough to matter, not before.
  async function walk(dirPath: string): Promise<ScanResult> {
    let names: string[];
    try {
      names = await fs.readdir(dirPath);
    } catch {
      return { sizeBytes: 0, fileCount: 0 };
    }

    let sizeBytes = 0;
    let fileCount = 0;

    for (const name of names) {
      const entryPath = path.join(dirPath, name);
      let lst;
      try {
        lst = await fs.lstat(entryPath);
      } catch {
        continue;
      }
      if (lst.isSymbolicLink()) continue;

      if (lst.isDirectory()) {
        const sub = await walk(entryPath);
        sizeBytes += sub.sizeBytes;
        fileCount += sub.fileCount;
        batch.push([
          entryPath,
          dirPath,
          name,
          null,
          "folder",
          1,
          sub.sizeBytes,
          sub.sizeBytes,
          lst.birthtime.toISOString(),
          lst.mtime.toISOString(),
          lst.atime.toISOString(),
          rootPath,
        ]);
      } else {
        sizeBytes += lst.size;
        fileCount += 1;
        const extension = name.includes(".") ? name.split(".").pop()!.toLowerCase() : null;
        batch.push([
          entryPath,
          dirPath,
          name,
          extension,
          classify(name, false),
          0,
          lst.size,
          lst.size,
          lst.birthtime.toISOString(),
          lst.mtime.toISOString(),
          lst.atime.toISOString(),
          rootPath,
        ]);
      }

      filesScanned++;
      if (batch.length >= BATCH_SIZE) flush();

      const now = Date.now();
      if (now - lastProgressEmit > PROGRESS_INTERVAL_MS) {
        lastProgressEmit = now;
        emitEvent({ type: "scan-progress", scanId, rootPath, filesScanned, currentPath: entryPath });
      }
    }

    return { sizeBytes, fileCount };
  }

  const result = await walk(rootPath);
  flush();

  const rootStat = await fs.lstat(rootPath);
  db.prepare(
    `INSERT INTO files (path, parent_path, name, extension, kind, is_dir, size_bytes, allocated_bytes, created_at, modified_at, accessed_at, scan_root)
     VALUES (?, ?, ?, NULL, 'folder', 1, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(path) DO UPDATE SET
       size_bytes = excluded.size_bytes, allocated_bytes = excluded.allocated_bytes, scan_root = excluded.scan_root`,
  ).run(
    rootPath,
    path.dirname(rootPath),
    path.basename(rootPath),
    result.sizeBytes,
    result.sizeBytes,
    rootStat.birthtime.toISOString(),
    rootStat.mtime.toISOString(),
    rootStat.atime.toISOString(),
    rootPath,
  );

  db.prepare(`UPDATE scan_runs SET status = 'completed', finished_at = ?, files_scanned = ? WHERE id = ?`).run(
    new Date().toISOString(),
    filesScanned,
    scanId,
  );

  emitEvent({ type: "scan-complete", scanId, rootPath, filesScanned, totalBytes: result.sizeBytes });
}
