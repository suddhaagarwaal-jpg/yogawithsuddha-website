import { NextResponse } from "next/server";
import { getPricingCatalog } from "@/lib/trial-booking-service";

export async function GET() {
  const catalog = await getPricingCatalog();
  return NextResponse.json({ catalog });
}
