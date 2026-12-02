import { NextResponse } from "next/server";
import { getActivePrograms } from "@/lib/booking-service";

export async function GET() {
  const programs = await getActivePrograms();
  return NextResponse.json({ programs });
}
