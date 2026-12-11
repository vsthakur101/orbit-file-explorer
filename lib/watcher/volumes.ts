import chokidar, { type FSWatcher } from "chokidar";
import { getVolumeInfo } from "../fs/volumeInfo";
import { upsertVolume, markVolumeDisconnected } from "../db/volumesRepo";
import { emitEvent } from "./bus";

// Singleton guarded on globalThis — chokidar watchers are long-lived and must
// not be re-created on every Next.js dev hot-reload or every route-handler call.
declare global {
  // eslint-disable-next-line no-var
  var __orbitVolumesWatcher: FSWatcher | undefined;
  var __orbitVolumesWatcherStarting: boolean | undefined;
}

/**
 * Every mounted volume on macOS — internal, external USB/SSD, network share,
 * or a mounted disk image — appears as a subdirectory of /Volumes. Watching
 * that one directory (non-recursively) is the entire drive-detection
 * mechanism: no polling, no manual refresh.
 */
export async function startVolumesWatcher() {
  if (globalThis.__orbitVolumesWatcher || globalThis.__orbitVolumesWatcherStarting) return;
  globalThis.__orbitVolumesWatcherStarting = true;

  // Seed the boot volume once; it never appears as a child of /Volumes itself.
  try {
    const boot = await getVolumeInfo("/");
    upsertVolume(boot);
  } catch (err) {
    console.error("[orbit] failed to read boot volume info", err);
  }

  const watcher = chokidar.watch("/Volumes", {
    depth: 0,
    ignoreInitial: false,
    awaitWriteFinish: { stabilityThreshold: 300, pollInterval: 100 },
  });

  watcher.on("addDir", async (mountPath) => {
    if (mountPath === "/Volumes") return;
    try {
      const info = await getVolumeInfo(mountPath);
      upsertVolume(info);
      emitEvent({ type: "volume-mounted", volume: info });
    } catch (err) {
      console.error("[orbit] failed to read volume info for", mountPath, err);
    }
  });

  watcher.on("unlinkDir", (mountPath) => {
    if (mountPath === "/Volumes") return;
    markVolumeDisconnected(mountPath);
    emitEvent({ type: "volume-unmounted", mountPath });
  });

  watcher.on("error", (err) => {
    console.error("[orbit] /Volumes watcher error", err);
  });

  globalThis.__orbitVolumesWatcher = watcher;
  globalThis.__orbitVolumesWatcherStarting = false;
}
