import { NextResponse } from "next/server";
import {
  getPreviewStore,
  isRazorpayConfigured,
  verifyPaymentSchema,
  verifyRazorpaySignature,
} from "@/lib/booking-service";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { getPreviewTrialState } from "@/lib/trial-booking-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifyPaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid payment verification payload." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const razorpayConfigured = isRazorpayConfigured();
    const dbReady = await isDatabaseAvailable();

    if (razorpayConfigured) {
      const secret = process.env.RAZORPAY_KEY_SECRET!;
      const valid = verifyRazorpaySignature({
        orderId: input.razorpayOrderId,
        paymentId: input.razorpayPaymentId,
        signature: input.razorpaySignature,
        secret,
      });

      if (!valid) {
        if (dbReady) {
          await prisma.payment.updateMany({
            where: { razorpayOrderId: input.razorpayOrderId },
            data: {
              status: "FAILED",
              failureReason: "Invalid Razorpay signature",
            },
          });
        }
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
    } else if (!input.previewMode) {
      return NextResponse.json(
        { error: "Razorpay keys are not configured on the server." },
        { status: 503 }
      );
    }

    if (dbReady) {
      const existingPayment = await prisma.payment.findUnique({
        where: { razorpayOrderId: input.razorpayOrderId },
        include: { booking: true },
      });

      if (!existingPayment || existingPayment.bookingId !== input.bookingId) {
        return NextResponse.json(
          { error: "Matching booking payment record was not found." },
          { status: 404 }
        );
      }

      if (existingPayment.status === "CAPTURED") {
        return NextResponse.json({
          verified: true,
          alreadyProcessed: true,
          persistedToDatabase: true,
          bookingReference: existingPayment.booking.bookingReference,
          razorpayPaymentId: existingPayment.razorpayPaymentId,
          verifiedAt: existingPayment.verifiedAt,
        });
      }

      const now = new Date();
      await prisma.$transaction(async (tx) => {
        await tx.payment.update({
          where: { id: existingPayment.id },
          data: {
            razorpayPaymentId: input.razorpayPaymentId,
            razorpaySignature: input.razorpaySignature,
            status: "CAPTURED",
            verifiedAt: now,
          },
        });
        await tx.booking.update({
          where: { id: existingPayment.bookingId },
          data: { status: "CONFIRMED" },
        });
        if (existingPayment.booking.trialBookingId) {
          await tx.trialBooking.update({
            where: { id: existingPayment.booking.trialBookingId },
            data: {
              creditAppliedBookingId: existingPayment.booking.bookingReference,
            },
          });
        }
      });

      return NextResponse.json({
        verified: true,
        alreadyProcessed: false,
        persistedToDatabase: true,
        bookingReference: existingPayment.booking.bookingReference,
        razorpayPaymentId: input.razorpayPaymentId,
        verifiedAt: now.toISOString(),
      });
    }

    const record = getPreviewStore().get(input.bookingId);
    if (!record || record.razorpayOrderId !== input.razorpayOrderId) {
      return NextResponse.json(
        { error: "Preview booking session expired or not found." },
        { status: 404 }
      );
    }

    if (record.status === "CONFIRMED") {
      return NextResponse.json({
        verified: true,
        alreadyProcessed: true,
        persistedToDatabase: false,
        bookingReference: record.bookingReference,
        razorpayPaymentId: record.razorpayPaymentId,
        verifiedAt: record.verifiedAt,
      });
    }

    record.status = "CONFIRMED";
    record.razorpayPaymentId = input.razorpayPaymentId;
    record.verifiedAt = new Date().toISOString();

    if (record.trialBookingId) {
      const trial = getPreviewTrialState().trialBookings.find(
        (t) => t.id === record.trialBookingId
      );
      if (trial) {
        trial.creditAppliedBookingId = record.bookingReference;
      }
    }

    return NextResponse.json({
      verified: true,
      alreadyProcessed: false,
      persistedToDatabase: false,
      bookingReference: record.bookingReference,
      razorpayPaymentId: record.razorpayPaymentId,
      verifiedAt: record.verifiedAt,
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json(
      { error: "Unable to verify payment right now." },
      { status: 500 }
    );
  }
}
