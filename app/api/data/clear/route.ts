import { NextResponse, connection } from "next/server";
import { clearScannedData } from "@/lib/db/maintenanceRepo";

export async function POST() {
  await connection();
  const result = clearScannedData();
  return NextResponse.json(result);
}
