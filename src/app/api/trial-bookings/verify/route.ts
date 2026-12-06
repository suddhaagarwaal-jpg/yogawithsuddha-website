import { NextResponse } from "next/server";
import { z } from "zod";
import {
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "@/lib/booking-service";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import {
  getPreviewTrialState,
  isSlotAvailableForBooking,
} from "@/lib/trial-booking-service";

const verifyTrialSchema = z.object({
  trialBookingId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  previewMode: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyTrialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid verification payload." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const razorpayConfigured = isRazorpayConfigured();
    const dbReady = await isDatabaseAvailable();

    if (razorpayConfigured) {
      const valid = verifyRazorpaySignature({
        orderId: input.razorpayOrderId,
        paymentId: input.razorpayPaymentId,
        signature: input.razorpaySignature,
        secret: process.env.RAZORPAY_KEY_SECRET!,
      });
      if (!valid) {
        if (dbReady) {
          await prisma.trialBooking.updateMany({
            where: { razorpayOrderId: input.razorpayOrderId },
            data: { status: "FAILED" },
          });
        }
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
    } else if (!input.previewMode) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured." },
        { status: 503 }
      );
    }

    if (dbReady) {
      const existing = await prisma.trialBooking.findUnique({
        where: { id: input.trialBookingId },
      });
      if (!existing || existing.razorpayOrderId !== input.razorpayOrderId) {
        return NextResponse.json(
          { error: "Matching trial booking not found." },
          { status: 404 }
        );
      }
      if (existing.status === "CONFIRMED") {
        return NextResponse.json({
          verified: true,
          alreadyProcessed: true,
          bookingReference: existing.bookingReference,
          razorpayPaymentId: existing.razorpayPaymentId,
        });
      }

      const now = new Date();
      await prisma.trialBooking.update({
        where: { id: existing.id },
        data: {
          status: "CONFIRMED",
          razorpayPaymentId: input.razorpayPaymentId,
          razorpaySignature: input.razorpaySignature,
          verifiedAt: now,
        },
      });

      return NextResponse.json({
        verified: true,
        alreadyProcessed: false,
        bookingReference: existing.bookingReference,
        razorpayPaymentId: input.razorpayPaymentId,
        verifiedAt: now.toISOString(),
      });
    }

    const rec = getPreviewTrialState().trialBookings.find(
      (t) =>
        t.id === input.trialBookingId &&
        t.razorpayOrderId === input.razorpayOrderId
    );
    if (!rec) {
      return NextResponse.json(
        { error: "Trial booking session not found." },
        { status: 404 }
      );
    }
    if (rec.status === "CONFIRMED") {
      return NextResponse.json({
        verified: true,
        alreadyProcessed: true,
        bookingReference: rec.bookingReference,
        razorpayPaymentId: rec.razorpayPaymentId,
      });
    }

    const stillFree = await isSlotAvailableForBooking(
      new Date(rec.slotStartUtc),
      new Date(rec.slotEndUtc),
      rec.id
    );
    if (!stillFree) {
      return NextResponse.json(
        { error: "Slot was claimed before payment completed." },
        { status: 409 }
      );
    }

    rec.status = "CONFIRMED";
    rec.razorpayPaymentId = input.razorpayPaymentId;
    rec.verifiedAt = new Date().toISOString();

    return NextResponse.json({
      verified: true,
      alreadyProcessed: false,
      bookingReference: rec.bookingReference,
      razorpayPaymentId: rec.razorpayPaymentId,
      verifiedAt: rec.verifiedAt,
    });
  } catch (error) {
    console.error("Verify trial payment error:", error);
    return NextResponse.json(
      { error: "Unable to verify trial booking payment." },
      { status: 500 }
    );
  }
}
