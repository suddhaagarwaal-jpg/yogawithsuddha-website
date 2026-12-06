import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";
import { getAdminDashboardSnapshot } from "@/lib/platform-store";
import { getPreviewStore } from "@/lib/booking-service";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import {
  getAvailabilityData,
  getPreviewTrialState,
  getPricingCatalog,
} from "@/lib/trial-booking-service";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [baseSnapshot, catalog, availability, dbReady] = await Promise.all([
    getAdminDashboardSnapshot(),
    getPricingCatalog(),
    getAvailabilityData(),
    isDatabaseAvailable(),
  ]);

  let trialBookings = [];
  let bookings = baseSnapshot.bookings;

  if (!dbReady) {
    trialBookings = getPreviewTrialState().trialBookings;
    bookings = Array.from(getPreviewStore().values()).map((b) => ({
      id: b.bookingId,
      bookingReference: b.bookingReference,
      customerName: b.customerName,
      email: b.email,
      country: b.country,
      programName: b.programName,
      currency: b.currency,
      amountMinor: b.amountMinor,
      status: b.status,
      createdAt: b.verifiedAt || new Date().toISOString(),
    }));
  } else {
    const rows = await prisma.trialBooking.findMany({
      orderBy: { createdAt: "desc" },
      take: 80,
    });
    trialBookings = rows.map((r) => ({
      ...r,
      slotStartUtc: r.slotStartUtc.toISOString(),
      slotEndUtc: r.slotEndUtc.toISOString(),
      verifiedAt: r.verifiedAt ? r.verifiedAt.toISOString() : null,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  return NextResponse.json({
    ...baseSnapshot,
    role: session.role,
    catalog,
    availability: {
      rules: availability.rules,
      blockedDates: availability.blockedDates,
      customSlots: availability.customSlots,
    },
    trialBookings,
    bookings,
  });
}
