import fs from "node:fs/promises";
import path from "node:path";
import { classify } from "./classify";
import type { FsEntry } from "@/types/entry";

export async function listDir(dirPath: string): Promise<FsEntry[]> {
  const names = await fs.readdir(dirPath);
  const entries = await Promise.all(
    names.map(async (name): Promise<FsEntry | null> => {
      const entryPath = path.join(dirPath, name);
      let lst;
      try {
        lst = await fs.lstat(entryPath);
      } catch {
        return null;
      }
      const isSymlink = lst.isSymbolicLink();
      let stat = lst;
      if (isSymlink) {
        try {
          stat = await fs.stat(entryPath);
        } catch {
          // broken symlink — keep lstat info, size/mtime will reflect the link itself
        }
      }
      const isDir = stat.isDirectory();
      const extension = !isDir && name.includes(".") ? name.split(".").pop()!.toLowerCase() : null;
      let childCount: number | null = null;
      if (isDir) {
        try {
          childCount = (await fs.readdir(entryPath)).length;
        } catch {
          childCount = null;
        }
      }
      return {
        name,
        path: entryPath,
        isDir,
        isSymlink,
        size: isDir ? null : stat.size,
        childCount,
        modifiedAt: stat.mtime.toISOString(),
        extension,
        kind: classify(name, isDir),
      };
    })
  );

  return entries
    .filter((e): e is FsEntry => e !== null)
    .sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });
}
