import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import { getStorageSummary } from "@/lib/scanner/summary";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const requested = searchParams.get("path");
  if (!requested) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const safePath = await resolveSafePath(requested);
    const summary = getStorageSummary(safePath);
    if (!summary) {
      return NextResponse.json({ error: "No completed scan for this folder yet" }, { status: 404 });
    }
    return NextResponse.json(summary);
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not build storage summary" }, { status: 404 });
  }
}
