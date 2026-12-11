import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import { startScan, isScanRunning } from "@/lib/scanner/scan";
import { getLatestScan } from "@/lib/scanner/summary";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const requested = searchParams.get("path");
  if (!requested) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const safePath = await resolveSafePath(requested);
    const scan = getLatestScan(safePath);
    return NextResponse.json({ scan, running: isScanRunning(safePath) });
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not read scan status" }, { status: 404 });
  }
}

export async function POST(request: Request) {
  await connection();
  let body: { path?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!body.path) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const safePath = await resolveSafePath(body.path);
    const scanId = await startScan(safePath);
    return NextResponse.json({ scanId, rootPath: safePath });
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    const message = err instanceof Error ? err.message : "Could not start scan";
    const status = message.includes("already running") ? 409 : 404;
    return NextResponse.json({ error: message }, { status });
  }
}
