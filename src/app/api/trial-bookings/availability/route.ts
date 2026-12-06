import { NextResponse } from "next/server";
import {
  getAvailableSlotsWindow,
  getPricingCatalog,
} from "@/lib/trial-booking-service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const timezone = searchParams.get("timezone") || "America/New_York";
  const daysParam = Number(searchParams.get("days") || "14");
  const startDateIst = searchParams.get("startDateIst") || undefined;

  const [slotsByDate, catalog] = await Promise.all([
    getAvailableSlotsWindow({
      clientTimezone: timezone,
      days: Number.isFinite(daysParam) ? daysParam : 14,
      startDateIst,
    }),
    getPricingCatalog(),
  ]);

  return NextResponse.json({
    slotsByDate,
    trialSession: catalog.trialSession,
  });
}
