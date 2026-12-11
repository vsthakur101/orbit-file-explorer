import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import { listDir } from "@/lib/fs/listDir";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const requested = searchParams.get("path");
  if (!requested) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const safePath = await resolveSafePath(requested);
    const entries = await listDir(safePath);
    return NextResponse.json({ path: safePath, entries });
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not list directory" }, { status: 404 });
  }
}
