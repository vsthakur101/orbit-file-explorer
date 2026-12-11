import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import { listWorkspaces, createWorkspace, deleteWorkspace } from "@/lib/db/workspacesRepo";

export async function GET() {
  await connection();
  return NextResponse.json({ workspaces: listWorkspaces() });
}

export async function POST(request: Request) {
  await connection();
  let body: { name?: string; path?: string; section?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const name = body.name?.trim();
  if (!name || !body.path || !body.section) {
    return NextResponse.json({ error: "Missing name, path, or section" }, { status: 400 });
  }

  try {
    const safePath = await resolveSafePath(body.path);
    const workspace = createWorkspace(name, safePath, body.section);
    return NextResponse.json({ workspace });
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not save workspace" }, { status: 404 });
  }
}

export async function DELETE(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }
  deleteWorkspace(id);
  return NextResponse.json({ ok: true });
}
