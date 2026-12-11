import { NextResponse, connection } from "next/server";
import { COLLECTIONS, runCollection, type CollectionRule } from "@/lib/scanner/collections";

const RULES = new Set(COLLECTIONS.map((c) => c.rule));

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const rule = searchParams.get("rule");

  if (!rule) {
    return NextResponse.json({ collections: COLLECTIONS });
  }
  if (!RULES.has(rule as CollectionRule)) {
    return NextResponse.json({ error: "Unknown collection" }, { status: 400 });
  }

  const items = runCollection(rule as CollectionRule);
  return NextResponse.json({ rule, items });
}
