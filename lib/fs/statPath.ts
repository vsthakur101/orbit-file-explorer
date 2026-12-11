import fs from "node:fs/promises";
import path from "node:path";
import { classify } from "./classify";
import { formatMode, formatOwner } from "./permissions";
import type { FsStat } from "@/types/entry";

export async function statPath(targetPath: string): Promise<FsStat> {
  const lst = await fs.lstat(targetPath);
  const isSymlink = lst.isSymbolicLink();
  const stat = isSymlink ? await fs.stat(targetPath).catch(() => lst) : lst;
  const isDir = stat.isDirectory();
  const name = path.basename(targetPath) || targetPath;

  let itemCount: number | null = null;
  if (isDir) {
    try {
      const names = await fs.readdir(targetPath);
      itemCount = names.length;
    } catch {
      itemCount = null;
    }
  }

  return {
    name,
    path: targetPath,
    parentPath: path.dirname(targetPath),
    isDir,
    isSymlink,
    kind: classify(name, isDir),
    size: isDir ? null : stat.size,
    itemCount,
    createdAt: stat.birthtime.toISOString(),
    modifiedAt: stat.mtime.toISOString(),
    accessedAt: stat.atime.toISOString(),
    permissions: formatMode(stat.mode, isDir),
    owner: formatOwner(stat.uid),
  };
}
