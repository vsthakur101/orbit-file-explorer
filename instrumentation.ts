export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startVolumesWatcher } = await import("./lib/watcher/volumes");
    await startVolumesWatcher();
  }
}
