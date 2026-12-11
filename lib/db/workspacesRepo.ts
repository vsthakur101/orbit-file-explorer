import { getDb } from "./client";

export interface WorkspaceRow {
  id: number;
  name: string;
  path: string;
  section: string;
  created_at: string;
}

export function listWorkspaces(): WorkspaceRow[] {
  const db = getDb();
  return db.prepare(`SELECT * FROM workspaces ORDER BY created_at DESC`).all() as unknown as WorkspaceRow[];
}

export function createWorkspace(name: string, path: string, section: string): WorkspaceRow {
  const db = getDb();
  const createdAt = new Date().toISOString();
  const result = db
    .prepare(`INSERT INTO workspaces (name, path, section, created_at) VALUES (?, ?, ?, ?)`)
    .run(name, path, section, createdAt);
  return { id: Number(result.lastInsertRowid), name, path, section, created_at: createdAt };
}

export function deleteWorkspace(id: number) {
  const db = getDb();
  db.prepare(`DELETE FROM workspaces WHERE id = ?`).run(id);
}
