import { NextResponse, connection } from "next/server";
import { getDb } from "@/lib/db/client";
import type { FileKind } from "@/lib/fs/classify";

interface RecentRow {
  path: string;
  name: string;
  kind: FileKind;
  is_dir: number;
  size_bytes: number | null;
  modified_at: string;
}

// Real last-modified timestamps from already-scanned data, not an observed
// event — genuine historical metadata, distinct from the live watcher log.
export async function GET() {
  await connection();
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT path, name, kind, is_dir, size_bytes, modified_at FROM files
       WHERE modified_at IS NOT NULL ORDER BY modified_at DESC LIMIT 30`,
    )
    .all() as unknown as RecentRow[];

  return NextResponse.json({
    items: rows.map((r) => ({
      path: r.path,
      name: r.name,
      kind: r.kind,
      isDir: !!r.is_dir,
      bytes: r.size_bytes,
      modifiedAt: r.modified_at,
    })),
  });
}
