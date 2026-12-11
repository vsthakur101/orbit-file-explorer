import { getDb } from "./client";
import type { VolumeRecord } from "../watcher/bus";

export function upsertVolume(v: VolumeRecord) {
  const db = getDb();
  db.prepare(
    `INSERT INTO volumes (mount_path, name, kind, total_bytes, free_bytes, connected_at, disconnected_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL)
     ON CONFLICT(mount_path) DO UPDATE SET
       name = excluded.name,
       kind = excluded.kind,
       total_bytes = excluded.total_bytes,
       free_bytes = excluded.free_bytes,
       connected_at = excluded.connected_at,
       disconnected_at = NULL`,
  ).run(v.mountPath, v.name, v.kind, v.totalBytes, v.freeBytes, v.connectedAt);
}

export function markVolumeDisconnected(mountPath: string) {
  const db = getDb();
  db.prepare(`UPDATE volumes SET disconnected_at = ? WHERE mount_path = ?`).run(
    new Date().toISOString(),
    mountPath,
  );
}

export interface VolumeRow {
  id: number;
  mount_path: string;
  name: string | null;
  kind: string | null;
  total_bytes: number | null;
  free_bytes: number | null;
  connected_at: string | null;
  disconnected_at: string | null;
}

export function listActiveVolumes(): VolumeRow[] {
  const db = getDb();
  return db
    .prepare(
      `SELECT * FROM volumes WHERE disconnected_at IS NULL ORDER BY (mount_path = '/') DESC, connected_at ASC`,
    )
    .all() as unknown as VolumeRow[];
}
