import { NextResponse } from "next/server";
import {
  getPreviewStore,
  isRazorpayConfigured,
  verifyPaymentSchema,
  verifyRazorpaySignature,
} from "@/lib/booking-service";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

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

    // Never allow client-triggered preview bypass when live Razorpay keys are active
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

      // Prevent duplicate payment processing (idempotency guard)
      if (existingPayment.status === "CAPTURED") {
        return NextResponse.json({
          verified: true,
          alreadyProcessed: true,
          bookingReference: existingPayment.booking.bookingReference,
          razorpayPaymentId: existingPayment.razorpayPaymentId,
          verifiedAt: existingPayment.verifiedAt,
        });
      }

      const now = new Date();
      await prisma.$transaction([
        prisma.payment.update({
          where: { id: existingPayment.id },
          data: {
            razorpayPaymentId: input.razorpayPaymentId,
            razorpaySignature: input.razorpaySignature,
            status: "CAPTURED",
            verifiedAt: now,
          },
        }),
        prisma.booking.update({
          where: { id: existingPayment.bookingId },
          data: { status: "CONFIRMED" },
        }),
      ]);

      return NextResponse.json({
        verified: true,
        alreadyProcessed: false,
        persistedToDatabase: true,
        bookingReference: existingPayment.booking.bookingReference,
        razorpayPaymentId: input.razorpayPaymentId,
        verifiedAt: now.toISOString(),
      });
    }

    // Preview store verification when MySQL is not connected yet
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
