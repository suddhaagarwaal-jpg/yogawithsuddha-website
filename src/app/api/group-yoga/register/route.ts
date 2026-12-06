import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/booking-service";
import { getPreviewState } from "@/lib/platform-store";
import { MARKET_COUNTRIES, type MarketCountryCode } from "@/lib/pricing-config";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { getPricingCatalog } from "@/lib/trial-booking-service";

const groupRegisterSchema = z.object({
  scope: z.enum(["INTERNATIONAL", "INDIA"]),
  marketCode: z.enum(["USA", "UK", "AUSTRALIA", "UAE", "INDIA"]),
  batchId: z.string().min(1),
  deliveryMode: z.enum(["ONLINE", "OFFLINE"]),
  durationMonths: z.union([z.literal(1), z.literal(3)]),
  participantGender: z.enum(["FEMALE", "MALE", "OTHER"]),
  fullName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(191),
  phone: z.string().trim().min(6).max(40),
  city: z.string().trim().min(2).max(100),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = groupRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all required group yoga registration fields." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const catalog = await getPricingCatalog();
    const market = MARKET_COUNTRIES[input.marketCode as MarketCountryCode];

    let amountMinor = 0;
    let currency = market.currency;
    let batchTitle = "";

    if (input.scope === "INDIA") {
      if (input.marketCode !== "INDIA") {
        return NextResponse.json(
          { error: "India group batches require India / INR selection." },
          { status: 400 }
        );
      }

      const batch = catalog.indiaGroupBatches.find((b) => b.id === input.batchId);
      if (!batch || !batch.isActive) {
        return NextResponse.json(
          { error: "Selected India yoga batch is not active." },
          { status: 404 }
        );
      }

      // Enforce 11 AM Women-Only batch rule
      if (
        batch.genderRestriction === "FEMALE_ONLY" &&
        input.participantGender !== "FEMALE"
      ) {
        return NextResponse.json(
          {
            error:
              "The 11:00 AM – 12:00 PM IST batch is strictly for female participants only. Please select the 7:00 AM – 8:00 AM IST Unisex batch.",
          },
          { status: 403 }
        );
      }

      // Enforce India Online 1-month unavailability
      if (input.deliveryMode === "ONLINE" && input.durationMonths === 1) {
        if (!batch.onlineOneMonthAvailable) {
          return NextResponse.json(
            {
              error:
                "One-month membership is not available for Online India classes. Please choose the 3-month Online plan (₹1,800) or Offline 1-month (₹800).",
            },
            { status: 422 }
          );
        }
      }

      currency = "INR";
      batchTitle = `${batch.title} (${batch.timeIst} • ${input.deliveryMode})`;
      if (input.deliveryMode === "OFFLINE") {
        amountMinor =
          input.durationMonths === 1
            ? batch.offlineOneMonthInrMinor
            : batch.offlineThreeMonthsInrMinor;
      } else {
        amountMinor =
          input.durationMonths === 1
            ? (batch.onlineOneMonthInrMinor ?? batch.onlineThreeMonthsInrMinor)
            : batch.onlineThreeMonthsInrMinor;
      }
    } else {
      // International Live Online Group Yoga
      if (input.marketCode === "INDIA") {
        return NextResponse.json(
          { error: "Please use India Group Yoga for Indian pricing." },
          { status: 400 }
        );
      }
      if (input.deliveryMode !== "ONLINE") {
        return NextResponse.json(
          { error: "International group yoga classes are live online only." },
          { status: 400 }
        );
      }
      const slot = catalog.internationalGroup.istSlots.find(
        (s) => s.id === input.batchId
      );
      if (!slot) {
        return NextResponse.json(
          { error: "Selected fixed IST batch timing not found." },
          { status: 404 }
        );
      }

      const intlCode = input.marketCode as Exclude<MarketCountryCode, "INDIA">;
      amountMinor =
        input.durationMonths === 1
          ? catalog.internationalGroup.oneMonthPricesMinor[intlCode]
          : catalog.internationalGroup.threeMonthPricesMinor[intlCode];
      batchTitle = `International Live Online Group Yoga (${slot.label})`;
    }

    const registrationRef = `GRP-${new Date().toISOString().slice(2, 10).replace(/-/g, "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const razorpayConfigured = isRazorpayConfigured();
    const razorpay = getRazorpayClient();

    let razorpayOrderId: string;
    let mode: "live" | "preview" = "preview";

    if (razorpayConfigured && razorpay) {
      try {
        const order = await razorpay.orders.create({
          amount: amountMinor,
          currency,
          receipt: registrationRef,
          notes: {
            scope: input.scope,
            batchTitle,
            durationMonths: String(input.durationMonths),
          },
        });
        razorpayOrderId = order.id;
        mode = "live";
      } catch (err: unknown) {
        const detail = err instanceof Error ? err.message : "Currency unavailable";
        return NextResponse.json(
          {
            error: `Razorpay cannot process ${currency} (${detail}). Please confirm international currency activation in your Razorpay dashboard.`,
          },
          { status: 422 }
        );
      }
    } else {
      razorpayOrderId = `order_grp_preview_${crypto.randomBytes(6).toString("hex")}`;
    }

    const dbReady = await isDatabaseAvailable();
    if (dbReady) {
      const created = await prisma.classRegistration.create({
        data: {
          registrationRef,
          fullName: input.fullName,
          email: input.email.toLowerCase(),
          phone: input.phone,
          city: input.city,
          country: market.countryName,
          participantGender: input.participantGender,
          preferredMode: input.deliveryMode,
          durationMonths: input.durationMonths,
          currency,
          amountInrMinor: amountMinor,
          paymentStatus: "PENDING",
          membershipStatus: "PENDING",
          razorpayOrderId,
        },
      });
      return NextResponse.json({
        mode,
        registrationId: created.id,
        registrationRef,
        razorpayOrderId,
        amountMinor,
        currency,
        batchTitle,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      });
    }

    const registrationId = `grp_${crypto.randomUUID()}`;
    getPreviewState().classRegistrations.unshift({
      id: registrationId,
      registrationRef,
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      phone: input.phone,
      city: input.city,
      batchTitle,
      planName: `${input.durationMonths}-Month ${input.deliveryMode} (${currency})`,
      preferredMode: input.deliveryMode,
      amountInrMinor: amountMinor,
      paymentStatus: "PENDING",
      membershipStatus: "PENDING",
      attendanceCount: 0,
      razorpayOrderId,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      mode,
      registrationId,
      registrationRef,
      razorpayOrderId,
      amountMinor,
      currency,
      batchTitle,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
    });
  } catch (error) {
    console.error("Group yoga registration error:", error);
    return NextResponse.json(
      { error: "Unable to create group yoga registration order." },
      { status: 500 }
    );
  }
}
