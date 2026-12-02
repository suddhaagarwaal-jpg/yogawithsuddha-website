import { NextResponse } from "next/server";
import { isRazorpayConfigured } from "@/lib/booking-service";
import { isDatabaseAvailable } from "@/lib/prisma";

export async function GET() {
  const [databaseConnected, razorpayConfigured] = await Promise.all([
    isDatabaseAvailable(),
    Promise.resolve(isRazorpayConfigured()),
  ]);

  return NextResponse.json({
    ok: true,
    databaseConnected,
    razorpayConfigured,
    mode: databaseConnected && razorpayConfigured ? "live" : "preview",
  });
}
