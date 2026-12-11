import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

// Singleton guarded on globalThis so Next.js dev's module hot-reloading
// doesn't open a second connection to the same file (node:sqlite locks it).
declare global {
  // eslint-disable-next-line no-var
  var __orbitDb: DatabaseSync | undefined;
}

function openDb(): DatabaseSync {
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const dbPath = path.join(dataDir, "orbit.db");

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  const schema = fs.readFileSync(
    path.join(process.cwd(), "lib", "db", "schema.sql"),
    "utf-8",
  );
  db.exec(schema);
  migrate(db);

  return db;
}

// Plain ALTER TABLE ADD COLUMN has no IF NOT EXISTS clause in SQLite, so
// columns added after schema.sql's CREATE TABLE first shipped are patched
// in here, guarded by checking PRAGMA table_info first.
function migrate(db: DatabaseSync) {
  const fileColumns = db.prepare("PRAGMA table_info(files)").all() as { name: string }[];
  const existingFileCols = new Set(fileColumns.map((c) => c.name));
  if (!existingFileCols.has("kind")) db.exec("ALTER TABLE files ADD COLUMN kind TEXT");
  if (!existingFileCols.has("scan_root")) db.exec("ALTER TABLE files ADD COLUMN scan_root TEXT");
  db.exec("CREATE INDEX IF NOT EXISTS idx_files_scan_root ON files(scan_root)");

  const activityColumns = db.prepare("PRAGMA table_info(activity_events)").all() as { name: string }[];
  const existingActivityCols = new Set(activityColumns.map((c) => c.name));
  if (!existingActivityCols.has("path")) db.exec("ALTER TABLE activity_events ADD COLUMN path TEXT");
  if (!existingActivityCols.has("name")) db.exec("ALTER TABLE activity_events ADD COLUMN name TEXT");
  if (!existingActivityCols.has("watched_path")) db.exec("ALTER TABLE activity_events ADD COLUMN watched_path TEXT");
  db.exec("CREATE INDEX IF NOT EXISTS idx_activity_watched_path ON activity_events(watched_path)");
}

export function getDb(): DatabaseSync {
  if (!globalThis.__orbitDb) {
    globalThis.__orbitDb = openDb();
  }
  return globalThis.__orbitDb;
}
