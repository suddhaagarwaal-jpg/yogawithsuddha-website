import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/booking-service";
import { MARKET_COUNTRIES, type MarketCountryCode } from "@/lib/pricing-config";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import {
  checkTrialEligibilityAndCredit,
  generateTrialRef,
  getPreviewTrialState,
  getPricingCatalog,
  isSlotAvailableForBooking,
} from "@/lib/trial-booking-service";

import { isUtcRangeBlockedByGroupClassIst } from "@/lib/timezone-slots";

const createTrialSchema = z.object({
  marketCode: z.enum(["USA", "UK", "AUSTRALIA", "UAE", "INDIA"]),
  fullName: z.string().trim().min(2, "Full name is required").max(140),
  email: z.string().trim().email("Valid email is required").max(191),
  whatsappCode: z.string().trim().regex(/^\+\d{1,4}$/),
  whatsappNumber: z.string().trim().regex(/^[0-9\s\-()]{6,20}$/),
  clientTimezone: z.string().trim().min(2).max(80),
  slotStartUtc: z.string().min(10),
  slotEndUtc: z.string().min(10),
  slotDateIst: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slotTimeIst: z.string().regex(/^\d{2}:\d{2}$/),
  goal: z.string().trim().min(2, "Please enter your main wellness goal").max(255),
  notes: z.string().trim().max(1500).optional(),
  acceptedTerms: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createTrialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check all required fields and accept the booking terms.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (input.marketCode === "INDIA") {
      return NextResponse.json(
        {
          error:
            "The 60-minute paid introductory trial session is available exclusively for USA, UK, Australia, and UAE / Dubai residents. Please explore India Group Yoga or contact us for Indian enquiries.",
        },
        { status: 403 }
      );
    }
    const market = MARKET_COUNTRIES[input.marketCode as MarketCountryCode];
    const catalog = await getPricingCatalog();

    // 1. Enforce one introductory trial per new client unless admin approved
    const eligibility = await checkTrialEligibilityAndCredit({
      email: input.email,
      marketCode: input.marketCode,
    });
    if (!eligibility.canBookNewTrial) {
      return NextResponse.json(
        {
          error:
            "Our records show you have already completed an introductory trial session. Only one introductory trial is permitted per new client unless approved by an administrator.",
        },
        { status: 409 }
      );
    }

    // 2. Prevent double booking on the selected slot
    const startUtc = new Date(input.slotStartUtc);
    const endUtc = new Date(input.slotEndUtc);
    if (Number.isNaN(startUtc.getTime()) || Number.isNaN(endUtc.getTime())) {
      return NextResponse.json(
        { error: "Invalid appointment date/time." },
        { status: 400 }
      );
    }
    if (isUtcRangeBlockedByGroupClassIst(startUtc, endUtc)) {
      return NextResponse.json(
        {
          error:
            "Trial sessions cannot be booked between 7:00 AM – 8:00 AM IST or 11:00 AM – 12:00 PM IST when live group classes are in session.",
        },
        { status: 422 }
      );
    }
    const slotFree = await isSlotAvailableForBooking(startUtc, endUtc);
    if (!slotFree) {
      return NextResponse.json(
        {
          error:
            "This time slot is already booked by another client. Because Suddha conducts all sessions personally, please select another available time slot.",
        },
        { status: 409 }
      );
    }

    // 3. Authoritative server-side fixed price in exact country currency
    const amountMinor = catalog.trialSession.pricesMinor[input.marketCode];
    const currency = market.currency;
    const bookingReference = generateTrialRef();
    const razorpayConfigured = isRazorpayConfigured();
    const razorpay = getRazorpayClient();

    let razorpayOrderId: string;
    let mode: "live" | "preview" = "preview";

    if (razorpayConfigured && razorpay) {
      try {
        const order = await razorpay.orders.create({
          amount: amountMinor,
          currency,
          receipt: bookingReference,
          notes: {
            type: "INTRO_TRIAL_60M",
            market: input.marketCode,
            slotDateIst: input.slotDateIst,
            slotTimeIst: input.slotTimeIst,
          },
        });
        razorpayOrderId = order.id;
        mode = "live";
      } catch (err: unknown) {
        const detail = err instanceof Error ? err.message : "Currency unavailable";
        return NextResponse.json(
          {
            error: `Razorpay cannot process ${currency} for this account (${detail}). Please check Razorpay international currency activation or contact Suddha for an approved payment link.`,
          },
          { status: 422 }
        );
      }
    } else {
      razorpayOrderId = `order_trl_preview_${crypto.randomBytes(6).toString("hex")}`;
    }

    const dbReady = await isDatabaseAvailable();
    if (dbReady) {
      const result = await prisma.$transaction(async (tx) => {
        const customer = await tx.customer.upsert({
          where: { email: input.email.toLowerCase() },
          update: {
            fullName: input.fullName,
            country: market.countryName,
            whatsappCode: input.whatsappCode,
            whatsappNumber: input.whatsappNumber,
            timezone: input.clientTimezone,
          },
          create: {
            fullName: input.fullName,
            email: input.email.toLowerCase(),
            country: market.countryName,
            whatsappCode: input.whatsappCode,
            whatsappNumber: input.whatsappNumber,
            timezone: input.clientTimezone,
          },
        });

        const trial = await tx.trialBooking.create({
          data: {
            bookingReference,
            customerId: customer.id,
            fullName: input.fullName,
            email: input.email.toLowerCase(),
            country: market.countryName,
            whatsappCode: input.whatsappCode,
            whatsappNumber: input.whatsappNumber,
            clientTimezone: input.clientTimezone,
            slotStartUtc: startUtc,
            slotEndUtc: endUtc,
            slotDateIst: input.slotDateIst,
            slotTimeIst: input.slotTimeIst,
            goal: input.goal,
            notes: input.notes || null,
            currency,
            amountMinor,
            status: "PENDING",
            razorpayOrderId,
          },
        });

        return { trialId: trial.id };
      });

      return NextResponse.json({
        mode,
        trialBookingId: result.trialId,
        bookingReference,
        razorpayOrderId,
        amountMinor,
        currency,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      });
    }

    const trialBookingId = `trl_${crypto.randomUUID()}`;
    getPreviewTrialState().trialBookings.unshift({
      id: trialBookingId,
      bookingReference,
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      country: market.countryName,
      marketCode: input.marketCode,
      whatsappCode: input.whatsappCode,
      whatsappNumber: input.whatsappNumber,
      clientTimezone: input.clientTimezone,
      slotStartUtc: startUtc.toISOString(),
      slotEndUtc: endUtc.toISOString(),
      slotDateIst: input.slotDateIst,
      slotTimeIst: input.slotTimeIst,
      goal: input.goal,
      notes: input.notes || null,
      currency,
      amountMinor,
      status: "PENDING",
      razorpayOrderId,
      adminOverrideRepeat: false,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      mode,
      trialBookingId,
      bookingReference,
      razorpayOrderId,
      amountMinor,
      currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
    });
  } catch (error) {
    console.error("Create trial booking error:", error);
    return NextResponse.json(
      { error: "Unable to create trial session order." },
      { status: 500 }
    );
  }
}
