import { statfs } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import plist from "plist";
import type { VolumeRecord } from "../watcher/bus";

const execFileAsync = promisify(execFile);

async function readDiskutilInfo(mountPath: string): Promise<Record<string, unknown> | null> {
  try {
    const { stdout } = await execFileAsync("diskutil", ["info", "-plist", mountPath], {
      timeout: 5000,
    });
    const parsed = plist.parse(stdout);
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function guessNetworkMount(mountPath: string): Promise<boolean> {
  try {
    const { stdout } = await execFileAsync("mount", [], { timeout: 5000 });
    const line = stdout.split("\n").find((l) => l.startsWith(`${mountPath} `) || l.includes(` on ${mountPath} `));
    if (!line) return false;
    return /\((smbfs|afpfs|nfs|webdav)/i.test(line);
  } catch {
    return false;
  }
}

/**
 * Resolves name/kind/capacity for a mounted volume. Used both for the
 * `/Volumes` watcher (external/network/disk-image volumes) and the boot
 * volume ("/"), which diskutil also reports on correctly.
 */
export async function getVolumeInfo(mountPath: string): Promise<VolumeRecord> {
  const fallbackName = mountPath === "/" ? "Macintosh HD" : path.basename(mountPath);

  let totalBytes: number | null = null;
  let freeBytes: number | null = null;
  try {
    const stats = await statfs(mountPath);
    totalBytes = stats.blocks * stats.bsize;
    freeBytes = stats.bavail * stats.bsize;
  } catch {
    // Volume may have been unmounted between the watcher event and this call.
  }

  const info = await readDiskutilInfo(mountPath);
  let kind: VolumeRecord["kind"] = "unknown";
  let name = fallbackName;

  if (info) {
    name = typeof info.VolumeName === "string" ? info.VolumeName : fallbackName;
    const isInternal = info.Internal === true;
    const isRemovable = info.RemovableMedia === true || info.Removable === true;
    if (isInternal) kind = "internal";
    else if (isRemovable || info.BusProtocol === "USB" || info.BusProtocol === "Thunderbolt") kind = "external";
    else kind = "external"; // diskutil-managed, not internal: treat as external by default
  } else if (await guessNetworkMount(mountPath)) {
    kind = "network";
  }

  return {
    mountPath,
    name,
    kind,
    totalBytes,
    freeBytes,
    connectedAt: new Date().toISOString(),
  };
}
