import { getDb } from "@/lib/db/client";
import { CACHE_DIR_NAMES } from "./summary";
import type { FileKind } from "@/lib/fs/classify";

// Smart Collections (docs/DESIGN_SYSTEM.md §15.5): rule-based virtual
// folders computed live over already-scanned data, not a saved/arbitrary
// rule-builder UI — scope kept to the fixed set docs/ARCHITECTURE.md §8
// names for Phase 5.
export type CollectionRule = "large-files" | "recent" | "dev-caches" | "duplicates";

export const COLLECTIONS: { rule: CollectionRule; label: string; description: string }[] = [
  { rule: "large-files", label: "Large files", description: "Over 100 MB" },
  { rule: "recent", label: "Recently modified", description: "Across everything you've scanned" },
  { rule: "dev-caches", label: "Developer caches", description: "node_modules, .next, dist, …" },
  { rule: "duplicates", label: "Duplicate candidates", description: "Same size, more than one file" },
];

export interface CollectionItem {
  path: string;
  name: string;
  kind: FileKind;
  isDir: boolean;
  bytes: number | null;
  modifiedAt: string | null;
}

interface RawRow {
  path: string;
  name: string;
  kind: FileKind;
  is_dir: number;
  size_bytes: number | null;
  modified_at: string | null;
}

function toItem(r: RawRow): CollectionItem {
  return { path: r.path, name: r.name, kind: r.kind, isDir: !!r.is_dir, bytes: r.size_bytes, modifiedAt: r.modified_at };
}

const LARGE_FILE_BYTES = 100 * 1024 * 1024;

export function runCollection(rule: CollectionRule, limit = 30): CollectionItem[] {
  const db = getDb();

  if (rule === "large-files") {
    const rows = db
      .prepare(
        `SELECT path, name, kind, is_dir, size_bytes, modified_at FROM files
         WHERE is_dir = 0 AND size_bytes > ? ORDER BY size_bytes DESC LIMIT ?`,
      )
      .all(LARGE_FILE_BYTES, limit) as unknown as RawRow[];
    return rows.map(toItem);
  }

  if (rule === "recent") {
    const rows = db
      .prepare(
        `SELECT path, name, kind, is_dir, size_bytes, modified_at FROM files
         WHERE modified_at IS NOT NULL ORDER BY modified_at DESC LIMIT ?`,
      )
      .all(limit) as unknown as RawRow[];
    return rows.map(toItem);
  }

  if (rule === "dev-caches") {
    const placeholders = CACHE_DIR_NAMES.map(() => "?").join(",");
    const rows = db
      .prepare(
        `SELECT path, name, kind, is_dir, size_bytes, modified_at FROM files
         WHERE is_dir = 1 AND name IN (${placeholders}) ORDER BY size_bytes DESC LIMIT ?`,
      )
      .all(...CACHE_DIR_NAMES, limit) as unknown as RawRow[];
    return rows.map(toItem);
  }

  // duplicates: same-size candidates, grouped, then re-fetched as rows.
  const dupGroups = db
    .prepare(
      `SELECT size_bytes, GROUP_CONCAT(path, '||') as paths FROM files
       WHERE is_dir = 0 AND size_bytes > 4096 GROUP BY size_bytes HAVING COUNT(*) > 1
       ORDER BY size_bytes * COUNT(*) DESC LIMIT ?`,
    )
    .all(limit) as unknown as { size_bytes: number; paths: string }[];

  const allPaths = dupGroups.flatMap((g) => g.paths.split("||"));
  if (allPaths.length === 0) return [];
  const placeholders = allPaths.map(() => "?").join(",");
  const rows = db
    .prepare(`SELECT path, name, kind, is_dir, size_bytes, modified_at FROM files WHERE path IN (${placeholders})`)
    .all(...allPaths) as unknown as RawRow[];
  return rows.slice(0, limit).map(toItem);
}
