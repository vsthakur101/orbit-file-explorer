import { getDb } from "./client";

/**
 * Wipes everything a scan produced (files, their FTS index via the
 * files_fts_ad trigger, activity history, scan run records) without
 * touching live volume state or saved workspaces.
 */
export function clearScannedData(): { filesDeleted: number } {
  const db = getDb();
  const { count } = db.prepare(`SELECT COUNT(*) as count FROM files`).get() as { count: number };
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM activity_events");
    db.exec("DELETE FROM file_tags");
    db.exec("DELETE FROM files");
    db.exec("DELETE FROM scan_runs");
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return { filesDeleted: count };
}
