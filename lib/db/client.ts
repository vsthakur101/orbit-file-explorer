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
  const columns = db.prepare("PRAGMA table_info(files)").all() as { name: string }[];
  const existing = new Set(columns.map((c) => c.name));
  if (!existing.has("kind")) db.exec("ALTER TABLE files ADD COLUMN kind TEXT");
  if (!existing.has("scan_root")) db.exec("ALTER TABLE files ADD COLUMN scan_root TEXT");
  db.exec("CREATE INDEX IF NOT EXISTS idx_files_scan_root ON files(scan_root)");
}

export function getDb(): DatabaseSync {
  if (!globalThis.__orbitDb) {
    globalThis.__orbitDb = openDb();
  }
  return globalThis.__orbitDb;
}
