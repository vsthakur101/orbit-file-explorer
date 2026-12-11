import type { FileKind } from "@/lib/fs/classify";

export interface FsEntry {
  name: string;
  path: string;
  isDir: boolean;
  isSymlink: boolean;
  size: number | null;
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
