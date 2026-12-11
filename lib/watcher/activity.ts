import chokidar, { type FSWatcher } from "chokidar";
import path from "node:path";
import { getDb } from "@/lib/db/client";
import { emitEvent } from "./bus";

// A single, re-targetable watcher — only the folder currently open in the
// Timeline view is watched, non-recursively (depth: 0) so this stays cheap
// even on a huge directory. Singleton guarded on globalThis for the same
// reason as the /Volumes watcher: survive Next.js dev hot-reload.
declare global {
  // eslint-disable-next-line no-var
  var __orbitActivityWatcher: FSWatcher | undefined;
  // eslint-disable-next-line no-var
  var __orbitActivityWatchedPath: string | undefined;
}

function record(watchedPath: string, eventType: "created" | "modified" | "deleted", filePath: string) {
  const db = getDb();
  const occurredAt = new Date().toISOString();
  const name = path.basename(filePath);
  db.prepare(
    `INSERT INTO activity_events (type, occurred_at, path, name, watched_path) VALUES (?, ?, ?, ?, ?)`,
  ).run(eventType, occurredAt, filePath, name, watchedPath);
  emitEvent({ type: "fs-activity", watchedPath, eventType, path: filePath, name, occurredAt });
}

/** (Re)targets the single live activity watcher at `targetPath`. A no-op if
 *  it's already watching that exact path. */
export function watchActivity(targetPath: string) {
  if (globalThis.__orbitActivityWatchedPath === targetPath && globalThis.__orbitActivityWatcher) return;

  globalThis.__orbitActivityWatcher?.close();

  const watcher = chokidar.watch(targetPath, {
    depth: 0,
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 },
  });

  watcher.on("add", (p) => record(targetPath, "created", p));
  watcher.on("addDir", (p) => {
    if (p !== targetPath) record(targetPath, "created", p);
  });
  watcher.on("change", (p) => record(targetPath, "modified", p));
  watcher.on("unlink", (p) => record(targetPath, "deleted", p));
  watcher.on("unlinkDir", (p) => {
    if (p !== targetPath) record(targetPath, "deleted", p);
  });
  watcher.on("error", (err) => console.error("[orbit] activity watcher error", err));

  globalThis.__orbitActivityWatcher = watcher;
  globalThis.__orbitActivityWatchedPath = targetPath;
}

export function currentlyWatchedPath(): string | null {
  return globalThis.__orbitActivityWatchedPath ?? null;
}
