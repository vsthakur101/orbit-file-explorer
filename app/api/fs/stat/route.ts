import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import { statPath } from "@/lib/fs/statPath";

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const requested = searchParams.get("path");
  if (!requested) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const safePath = await resolveSafePath(requested);
    const stat = await statPath(safePath);
    return NextResponse.json(stat);
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not stat path" }, { status: 404 });
  }
}
