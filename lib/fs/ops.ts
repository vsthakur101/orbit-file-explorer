import { execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import trash from "trash";

const execFileAsync = promisify(execFile);

export class InvalidNameError extends Error {}
export class AlreadyExistsError extends Error {}

/** A bare filename: no path separators, and not "." or "..". */
function assertValidName(name: string) {
  if (!name || name === "." || name === ".." || name.includes("/") || name.includes("\0")) {
    throw new InvalidNameError(`Invalid name: ${name}`);
  }
}

export async function openInApp(safePath: string): Promise<void> {
  await execFileAsync("open", [safePath]);
}

export async function revealInFinder(safePath: string): Promise<void> {
  await execFileAsync("open", ["-R", safePath]);
}

export async function renamePath(safePath: string, newName: string): Promise<string> {
  assertValidName(newName);
  const newPath = path.join(path.dirname(safePath), newName);
  const exists = await fs
    .stat(newPath)
    .then(() => true)
    .catch(() => false);
  if (exists) {
    throw new AlreadyExistsError(`${newName} already exists`);
  }
  await fs.rename(safePath, newPath);
  return newPath;
}

export async function trashPath(safePath: string): Promise<void> {
  await trash([safePath]);
}
