import type { FileKind } from "@/lib/fs/classify";

export interface FsEntry {
  name: string;
  path: string;
  isDir: boolean;
  isSymlink: boolean;
  size: number | null;
  /** Shallow (one-level) child count for directories; null for files. A real,
   *  cheap proxy for "how big is this folder" until the Phase 4 recursive
   *  scanner computes true aggregate size_bytes. */
  childCount: number | null;
  modifiedAt: string | null;
  extension: string | null;
  kind: FileKind;
}

export interface FsStat {
  name: string;
  path: string;
  parentPath: string;
  isDir: boolean;
  isSymlink: boolean;
  kind: FileKind;
  size: number | null;
  itemCount: number | null;
  createdAt: string | null;
  modifiedAt: string | null;
  accessedAt: string | null;
  permissions: string;
  owner: string | null;
}
