import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import { watchActivity } from "@/lib/watcher/activity";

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
    watchActivity(safePath);
    return NextResponse.json({ watching: safePath });
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not watch folder" }, { status: 404 });
  }
}
