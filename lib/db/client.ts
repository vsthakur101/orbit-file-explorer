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

  return db;
}

export function getDb(): DatabaseSync {
  if (!globalThis.__orbitDb) {
    globalThis.__orbitDb = openDb();
  }
  return globalThis.__orbitDb;
}
