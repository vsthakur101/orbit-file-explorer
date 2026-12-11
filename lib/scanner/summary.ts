import { getDb } from "@/lib/db/client";
import type { FileKind } from "@/lib/fs/classify";

// Common developer-cache / build-output directory names — real, bounded
// name matching rather than any fabricated heuristic. Exported for reuse by
// the "Developer caches" smart collection (app/api/collections).
export const CACHE_DIR_NAMES = [
  "node_modules", ".cache", "__pycache__", ".venv", "venv", "dist", "build",
  ".next", "Pods", "DerivedData", ".gradle", "target", ".pytest_cache",
  ".turbo", ".parcel-cache", "coverage", ".nuxt", ".pnpm-store",
];

interface FileRow {
  path: string;
  name: string;
  parent_path: string;
  kind: FileKind;
  is_dir: number;
  size_bytes: number | null;
}

export interface ScanStatus {
  scanId: number;
  rootPath: string;
  status: "running" | "completed" | "failed" | "cancelled";
  startedAt: string;
  finishedAt: string | null;
  filesScanned: number;
}

export function getLatestScan(rootPath: string): ScanStatus | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, root_path, status, started_at, finished_at, files_scanned
       FROM scan_runs WHERE root_path = ? ORDER BY started_at DESC LIMIT 1`,
    )
    .get(rootPath) as
    | { id: number; root_path: string; status: string; started_at: string; finished_at: string | null; files_scanned: number }
    | undefined;
  if (!row) return null;
  return {
    scanId: row.id,
    rootPath: row.root_path,
    status: row.status as ScanStatus["status"],
    startedAt: row.started_at,
    finishedAt: row.finished_at,
    filesScanned: row.files_scanned,
  };
}

export interface TreemapNode {
  name: string;
  path: string;
  value: number; // bytes
  kind: FileKind | "folder";
  children?: TreemapNode[];
}

export interface StorageSummary {
  rootPath: string;
  totalBytes: number;
  fileCount: number;
  dirCount: number;
  byKind: { kind: FileKind; bytes: number }[];
  largestFolders: { path: string; name: string; bytes: number }[];
  largestFiles: { path: string; name: string; bytes: number }[];
  reclaimable: { path: string; name: string; bytes: number }[];
  reclaimableTotal: number;
  duplicateCandidates: { sizeBytes: number; count: number; paths: string[] }[];
  treemap: TreemapNode;
}

function childTree(db: ReturnType<typeof getDb>, parentPath: string, scanRoot: string, depth: number, limit: number): TreemapNode[] {
  const rows = db
    .prepare(
      `SELECT path, name, kind, is_dir, size_bytes FROM files
       WHERE parent_path = ? AND scan_root = ? ORDER BY size_bytes DESC LIMIT ?`,
    )
    .all(parentPath, scanRoot, limit) as unknown as FileRow[];

  return rows
    .filter((r) => (r.size_bytes ?? 0) > 0)
    .map((r) => ({
      name: r.name,
      path: r.path,
      value: r.size_bytes ?? 0,
      kind: r.is_dir ? "folder" : r.kind,
      children: r.is_dir && depth > 0 ? childTree(db, r.path, scanRoot, depth - 1, Math.max(4, Math.floor(limit / 2))) : undefined,
    }));
}

export function getStorageSummary(rootPath: string): StorageSummary | null {
  const db = getDb();
  const scan = getLatestScan(rootPath);
  if (!scan || scan.status === "running") return null;

  const rootRow = db
    .prepare(`SELECT name, size_bytes FROM files WHERE path = ? AND scan_root = ?`)
    .get(rootPath, rootPath) as { name: string; size_bytes: number | null } | undefined;
  const totalBytes = rootRow?.size_bytes ?? 0;

  const counts = db
    .prepare(
      `SELECT
         SUM(CASE WHEN is_dir = 0 THEN 1 ELSE 0 END) as file_count,
         SUM(CASE WHEN is_dir = 1 THEN 1 ELSE 0 END) as dir_count
       FROM files WHERE scan_root = ? AND path != ?`,
    )
    .get(rootPath, rootPath) as { file_count: number | null; dir_count: number | null };

  const byKindRows = db
    .prepare(
      `SELECT kind, SUM(size_bytes) as bytes FROM files
       WHERE scan_root = ? AND is_dir = 0 GROUP BY kind ORDER BY bytes DESC`,
    )
    .all(rootPath) as { kind: FileKind; bytes: number }[];

  const largestFolders = db
    .prepare(
      `SELECT path, name, size_bytes as bytes FROM files
       WHERE scan_root = ? AND is_dir = 1 AND path != ? ORDER BY size_bytes DESC LIMIT 8`,
    )
    .all(rootPath, rootPath) as { path: string; name: string; bytes: number }[];

  const largestFiles = db
    .prepare(
      `SELECT path, name, size_bytes as bytes FROM files
       WHERE scan_root = ? AND is_dir = 0 ORDER BY size_bytes DESC LIMIT 8`,
    )
    .all(rootPath) as { path: string; name: string; bytes: number }[];

  const placeholders = CACHE_DIR_NAMES.map(() => "?").join(",");
  const reclaimable = db
    .prepare(
      `SELECT path, name, size_bytes as bytes FROM files
       WHERE scan_root = ? AND is_dir = 1 AND name IN (${placeholders})
       ORDER BY size_bytes DESC LIMIT 15`,
    )
    .all(rootPath, ...CACHE_DIR_NAMES) as { path: string; name: string; bytes: number }[];
  const reclaimableTotal = reclaimable.reduce((sum, r) => sum + r.bytes, 0);

  const dupRows = db
    .prepare(
      `SELECT size_bytes, COUNT(*) as cnt, GROUP_CONCAT(path, '||') as paths FROM files
       WHERE scan_root = ? AND is_dir = 0 AND size_bytes > 4096
       GROUP BY size_bytes HAVING cnt > 1 ORDER BY size_bytes * cnt DESC LIMIT 10`,
    )
    .all(rootPath) as { size_bytes: number; cnt: number; paths: string }[];

  const treemap: TreemapNode = {
    name: rootRow?.name ?? rootPath.split("/").pop() ?? rootPath,
    path: rootPath,
    value: totalBytes,
    kind: "folder",
    children: childTree(db, rootPath, rootPath, 1, 12),
  };

  return {
    rootPath,
    totalBytes,
    fileCount: counts.file_count ?? 0,
    dirCount: counts.dir_count ?? 0,
    byKind: byKindRows,
    largestFolders,
    largestFiles,
    reclaimable,
    reclaimableTotal,
    duplicateCandidates: dupRows.map((r) => ({
      sizeBytes: r.size_bytes,
      count: r.cnt,
      paths: r.paths.split("||"),
    })),
    treemap,
  };
}
