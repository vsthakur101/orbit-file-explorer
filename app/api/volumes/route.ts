import { NextResponse, connection } from "next/server";
import { startVolumesWatcher } from "@/lib/watcher/volumes";
import { listActiveVolumes } from "@/lib/db/volumesRepo";

export async function GET() {
  // Forces this route to render per-request under Next's Cache Components
  // model — without it, a handler with no dynamic API calls can be executed
  // once at build time and served as a static response forever, which would
  // freeze the volume list (and would start the filesystem watcher at build
  // time too).
  await connection();
  await startVolumesWatcher();
  const rows = listActiveVolumes();
  const volumes = rows.map((r) => ({
    mountPath: r.mount_path,
    name: r.name,
    kind: r.kind,
    totalBytes: r.total_bytes,
    freeBytes: r.free_bytes,
    connectedAt: r.connected_at,
  }));
  return NextResponse.json({ volumes });
}
