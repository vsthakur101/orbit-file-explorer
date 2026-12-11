import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import {
  openInApp,
  revealInFinder,
  renamePath,
  trashPath,
  InvalidNameError,
  AlreadyExistsError,
} from "@/lib/fs/ops";

type OpBody =
  | { op: "open"; path: string }
  | { op: "reveal"; path: string }
  | { op: "rename"; path: string; newName: string }
  | { op: "trash"; path: string };

export async function POST(request: Request) {
  await connection();
  let body: OpBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body || typeof body.path !== "string") {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  let safePath: string;
  try {
    safePath = await resolveSafePath(body.path);
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Path not found" }, { status: 404 });
  }

  try {
    switch (body.op) {
      case "open":
        await openInApp(safePath);
        return NextResponse.json({ ok: true });
      case "reveal":
        await revealInFinder(safePath);
        return NextResponse.json({ ok: true });
      case "rename": {
        const newPath = await renamePath(safePath, body.newName);
        return NextResponse.json({ ok: true, path: newPath });
      }
      case "trash":
        await trashPath(safePath);
        return NextResponse.json({ ok: true });
      default:
        return NextResponse.json({ error: "Unknown op" }, { status: 400 });
    }
  } catch (err) {
    if (err instanceof InvalidNameError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err instanceof AlreadyExistsError) {
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    return NextResponse.json({ error: "Operation failed" }, { status: 500 });
  }
}
