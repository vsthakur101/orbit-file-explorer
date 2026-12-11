import { NextResponse, connection } from "next/server";
import { resolveSafePath, PathNotAllowedError } from "@/lib/fs/security";
import { getDb } from "@/lib/db/client";

interface ActivityRow {
  type: string;
  occurred_at: string;
  path: string;
  name: string;
}

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const requested = searchParams.get("path");
  if (!requested) {
    return NextResponse.json({ error: "Missing path" }, { status: 400 });
  }

  try {
    const safePath = await resolveSafePath(requested);
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT type, occurred_at, path, name FROM activity_events
         WHERE watched_path = ? ORDER BY occurred_at DESC LIMIT 100`,
      )
      .all(safePath) as unknown as ActivityRow[];

    return NextResponse.json({
      events: rows.map((r) => ({ eventType: r.type, occurredAt: r.occurred_at, path: r.path, name: r.name })),
    });
  } catch (err) {
    if (err instanceof PathNotAllowedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    return NextResponse.json({ error: "Could not read activity log" }, { status: 404 });
  }
}
