import os from "node:os";

export function formatMode(mode: number, isDir: boolean): string {
  const perms = mode & 0o777;
  const bits = ["r", "w", "x"];
  let out = isDir ? "d" : "-";
  for (let shift = 2; shift >= 0; shift--) {
    const group = (perms >> (shift * 3)) & 0o7;
    for (let i = 0; i < 3; i++) {
      out += group & (1 << (2 - i)) ? bits[i] : "-";
    }
  }
  return out;
}

export function formatOwner(uid: number): string {
  try {
    const current = os.userInfo();
    if (current.uid === uid) return current.username;
  } catch {
    // fall through
  }
  return `uid ${uid}`;
}

/** A short, human label like "Read & Write" or "Read only", based on the owner's bits. */
export function permissionsLabel(mode: number): string {
  const ownerBits = (mode >> 6) & 0o7;
  const canRead = Boolean(ownerBits & 0o4);
  const canWrite = Boolean(ownerBits & 0o2);
  if (canRead && canWrite) return "Read & Write";
  if (canRead) return "Read only";
  if (canWrite) return "Write only";
  return "No access";
}
