import { NextResponse, connection } from "next/server";
import { getDb } from "@/lib/db/client";
import type { FileKind } from "@/lib/fs/classify";

interface SearchRow {
  path: string;
  name: string;
  kind: FileKind;
  is_dir: number;
  size_bytes: number | null;
  modified_at: string | null;
}

// Builds a safe FTS5 MATCH expression: each whitespace-separated token,
// stripped to word characters, becomes a quoted prefix match, ANDed
// together (FTS5's implicit default) — e.g. "orb fil" -> "orb"* "fil"*.
function buildMatchQuery(raw: string): string | null {
  const tokens = raw
    .split(/\s+/)
    .map((t) => t.replace(/[^\p{L}\p{N}_.-]/gu, ""))
    .filter(Boolean);
  if (tokens.length === 0) return null;
  return tokens.map((t) => `"${t}"*`).join(" ");
}

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const limit = Math.min(50, Number(searchParams.get("limit")) || 30);

  const matchQuery = buildMatchQuery(q);
  if (!matchQuery) {
    return NextResponse.json({ results: [] });
  }

  try {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT f.path, f.name, f.kind, f.is_dir, f.size_bytes, f.modified_at
         FROM files_fts
         JOIN files f ON f.id = files_fts.rowid
         WHERE files_fts MATCH ?
         ORDER BY rank
         LIMIT ?`,
      )
      .all(matchQuery, limit) as unknown as SearchRow[];

    return NextResponse.json({
      results: rows.map((r) => ({
        path: r.path,
        name: r.name,
        kind: r.kind,
        isDir: !!r.is_dir,
        bytes: r.size_bytes,
        modifiedAt: r.modified_at,
      })),
    });
  } catch {
    // A malformed FTS5 query (edge-case token syntax) shouldn't 500 the palette.
    return NextResponse.json({ results: [] });
  }
}
