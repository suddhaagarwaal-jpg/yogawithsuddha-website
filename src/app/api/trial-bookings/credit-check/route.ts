import { NextResponse } from "next/server";
import type { MarketCountryCode } from "@/lib/pricing-config";
import { checkTrialEligibilityAndCredit } from "@/lib/trial-booking-service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email") || "";
  const market = (searchParams.get("market") || "USA") as MarketCountryCode;

  if (!email.includes("@")) {
    return NextResponse.json({
      canBookNewTrial: true,
      alreadyCompletedTrial: false,
      eligibleForCredit: false,
      creditAmountMinor: 0,
    });
  }

  const result = await checkTrialEligibilityAndCredit({
    email,
    marketCode: market,
  });

  return NextResponse.json(result);
}
