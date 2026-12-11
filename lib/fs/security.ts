import fs from "node:fs/promises";
import path from "node:path";
import { getAuthorizedRoots } from "./roots";

export class PathNotAllowedError extends Error {
  constructor(requested: string) {
    super(`Path not allowed: ${requested}`);
    this.name = "PathNotAllowedError";
  }
}

function isInside(root: string, target: string): boolean {
  const relative = path.relative(root, target);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

/**
 * Resolves a client-supplied path to its real, canonical form and checks it
 * falls inside an authorized root. Throws PathNotAllowedError otherwise.
 * Canonicalizing with fs.realpath (rather than trusting the raw string)
 * closes symlink/`..`-escape tricks per docs/ARCHITECTURE.md §6.
 */
export async function resolveSafePath(requestedPath: string): Promise<string> {
  if (typeof requestedPath !== "string" || requestedPath.length === 0) {
    throw new PathNotAllowedError(String(requestedPath));
  }
  let real: string;
  try {
    real = await fs.realpath(requestedPath);
  } catch {
    throw new PathNotAllowedError(requestedPath);
  }
  const roots = getAuthorizedRoots();
  const realRoots = await Promise.all(
    roots.map(async (r) => {
      try {
        return await fs.realpath(r);
      } catch {
        return null;
      }
    })
  );
  const allowed = realRoots.some((root) => root && isInside(root, real));
  if (!allowed) {
    throw new PathNotAllowedError(requestedPath);
  }
  return real;
}
