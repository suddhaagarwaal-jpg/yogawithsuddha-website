import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  createOrderSchema,
  generateBookingReference,
  getActivePrograms,
  getPreviewStore,
  getRazorpayClient,
  isRazorpayConfigured,
} from "@/lib/booking-service";
import type { MarketCountryCode } from "@/lib/pricing-config";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import {
  checkTrialEligibilityAndCredit,
  getPricingCatalog,
} from "@/lib/trial-booking-service";

function inferMarketCode(
  currency: string,
  marketCode?: MarketCountryCode
): MarketCountryCode {
  if (marketCode) return marketCode;
  if (currency === "GBP") return "UK";
  if (currency === "AUD") return "AUSTRALIA";
  if (currency === "AED") return "UAE";
  if (currency === "INR") return "INDIA";
  return "USA";
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid booking details",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const [programs, catalog] = await Promise.all([
      getActivePrograms(),
      getPricingCatalog(),
    ]);

    const marketCode = inferMarketCode(input.currency, input.marketCode);
    const isPrivate20Hr =
      input.programSlug === "holistic-wellness-coaching" ||
      input.programSlug === "20-hour-personal-wellness-coaching";

    let selectedName = catalog.privateCoaching.title;
    let originalAmountMinor = catalog.privateCoaching.pricesMinor[marketCode];

    if (!isPrivate20Hr) {
      const selectedProgram = programs.find((p) => p.slug === input.programSlug);
      if (!selectedProgram) {
        return NextResponse.json(
          { error: "Selected program was not found." },
          { status: 404 }
        );
      }
      selectedName = selectedProgram.name;
      originalAmountMinor = selectedProgram.pricesMinor[input.currency];
    }

    if (!Number.isInteger(originalAmountMinor) || originalAmountMinor <= 0) {
      return NextResponse.json(
        { error: `Pricing is not configured for ${input.currency}.` },
        { status: 422 }
      );
    }

    // Apply backend-verified 7-day Trial Fee Credit when enrolling in the 20-Hour Programme
    let trialCreditMinor = 0;
    let trialBookingId: string | null = null;
    if (isPrivate20Hr) {
      const creditCheck = await checkTrialEligibilityAndCredit({
        email: input.email,
        marketCode,
      });
      if (creditCheck.eligibleForCredit && creditCheck.trialBookingId) {
        trialCreditMinor = Math.min(
          creditCheck.creditAmountMinor,
          originalAmountMinor - 100
        );
        trialBookingId = creditCheck.trialBookingId;
      }
    }

    const finalAmountMinor = originalAmountMinor - trialCreditMinor;
    const bookingReference = generateBookingReference();
    const dbReady = await isDatabaseAvailable();
    const razorpayReady = isRazorpayConfigured();
    const razorpay = getRazorpayClient();

    let razorpayOrderId: string;
    let mode: "live" | "preview" = "preview";

    if (razorpayReady && razorpay) {
      try {
        const order = await razorpay.orders.create({
          amount: finalAmountMinor,
          currency: input.currency,
          receipt: bookingReference,
          notes: {
            programSlug: input.programSlug,
            programName: selectedName,
            country: input.country,
            timezone: input.clientTimezone,
            trialCreditMinor: String(trialCreditMinor),
          },
        });
        razorpayOrderId = order.id;
        mode = "live";
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : "Razorpay order creation failed";
        return NextResponse.json(
          {
            error:
              "Unable to create Razorpay order for the selected currency. Please confirm international currency activation in your Razorpay dashboard or contact Suddha for an approved payment link.",
            details: errorMessage,
          },
          { status: 422 }
        );
      }
    } else {
      razorpayOrderId = `order_preview_${crypto.randomBytes(6).toString("hex")}`;
    }

    if (dbReady) {
      const result = await prisma.$transaction(async (tx) => {
        const customer = await tx.customer.upsert({
          where: { email: input.email.toLowerCase() },
          update: {
            fullName: input.fullName,
            country: input.country,
            whatsappCode: input.whatsappCode,
            whatsappNumber: input.whatsappNumber,
            timezone: input.clientTimezone,
          },
          create: {
            fullName: input.fullName,
            email: input.email.toLowerCase(),
            country: input.country,
            whatsappCode: input.whatsappCode,
            whatsappNumber: input.whatsappNumber,
            timezone: input.clientTimezone,
          },
        });

        const booking = await tx.booking.create({
          data: {
            bookingReference,
            customerId: customer.id,
            programSlug: input.programSlug,
            programName: selectedName,
            preferredTime: input.preferredTime,
            clientTimezone: input.clientTimezone,
            preferredStartDate: input.preferredStartDate || null,
            message: input.message || null,
            currency: input.currency,
            originalAmountMinor,
            trialCreditMinor,
            amountMinor: finalAmountMinor,
            trialBookingId,
            sessionsTotal: catalog.privateCoaching.totalSessions,
            sessionDurationMin: catalog.privateCoaching.sessionDurationMin,
            weeksDuration: catalog.privateCoaching.weeksDuration,
            status: "PENDING",
          },
        });

        await tx.payment.create({
          data: {
            bookingId: booking.id,
            customerId: customer.id,
            provider: "razorpay",
            razorpayOrderId,
            amountMinor: finalAmountMinor,
            currency: input.currency,
            status: "CREATED",
          },
        });

        return { bookingId: booking.id };
      });

      return NextResponse.json({
        mode,
        persistedToDatabase: true,
        bookingId: result.bookingId,
        bookingReference,
        razorpayOrderId,
        originalAmountMinor,
        trialCreditMinor,
        amountMinor: finalAmountMinor,
        currency: input.currency,
        programName: selectedName,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      });
    }

    const bookingId = `prev_${crypto.randomUUID()}`;
    getPreviewStore().set(bookingId, {
      bookingId,
      bookingReference,
      customerName: input.fullName,
      email: input.email.toLowerCase(),
      country: input.country,
      whatsappFull: `${input.whatsappCode} ${input.whatsappNumber}`,
      programSlug: input.programSlug,
      programName: selectedName,
      preferredTime: input.preferredTime,
      clientTimezone: input.clientTimezone,
      currency: input.currency,
      originalAmountMinor,
      trialCreditMinor,
      trialBookingId,
      amountMinor: finalAmountMinor,
      razorpayOrderId,
      status: "PENDING",
    });

    return NextResponse.json({
      mode,
      persistedToDatabase: false,
      bookingId,
      bookingReference,
      razorpayOrderId,
      originalAmountMinor,
      trialCreditMinor,
      amountMinor: finalAmountMinor,
      currency: input.currency,
      programName: selectedName,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
    });
  } catch (error) {
    console.error("Create booking order error:", error);
    return NextResponse.json(
      { error: "Unable to create booking order. Please try again." },
      { status: 500 }
    );
  }
}
