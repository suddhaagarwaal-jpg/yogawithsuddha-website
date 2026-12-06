import crypto from "crypto";
import { NextResponse } from "next/server";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

/**
 * Razorpay Server-Side Webhook Handler
 * Verifies X-Razorpay-Signature against the raw request body using RAZORPAY_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { error: "Razorpay webhook secret is not configured." },
        { status: 503 }
      );
    }

    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    if (!signature) {
      return NextResponse.json(
        { error: "Missing x-razorpay-signature header." },
        { status: 400 }
      );
    }

    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(signature, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            error_description?: string;
          };
        };
      };
    };

    const paymentEntity = event.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;
    const paymentId = paymentEntity?.id;
    if (!orderId) {
      return NextResponse.json({ received: true });
    }

    const dbReady = await isDatabaseAvailable();
    if (!dbReady) {
      return NextResponse.json({ received: true, databaseConnected: false });
    }

    if (event.event === "payment.captured" && paymentId) {
      const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: orderId },
      });
      if (payment && payment.status !== "CAPTURED") {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: payment.id },
            data: {
              razorpayPaymentId: paymentId,
              status: "CAPTURED",
              verifiedAt: new Date(),
              rawPayload: event as object,
            },
          }),
          prisma.booking.update({
            where: { id: payment.bookingId },
            data: { status: "CONFIRMED" },
          }),
        ]);
      }

      await prisma.classRegistration.updateMany({
        where: { razorpayOrderId: orderId, paymentStatus: { not: "PAID" } },
        data: {
          paymentStatus: "PAID",
          membershipStatus: "ACTIVE",
          razorpayPaymentId: paymentId,
        },
      });

      await prisma.trialBooking.updateMany({
        where: { razorpayOrderId: orderId, status: { not: "CONFIRMED" } },
        data: {
          status: "CONFIRMED",
          razorpayPaymentId: paymentId,
          verifiedAt: new Date(),
        },
      });
    } else if (event.event === "payment.failed") {
      await prisma.payment.updateMany({
        where: { razorpayOrderId: orderId, status: "CREATED" },
        data: {
          status: "FAILED",
          failureReason:
            paymentEntity?.error_description || "Webhook reported payment failure",
          rawPayload: event as object,
        },
      });

      await prisma.trialBooking.updateMany({
        where: { razorpayOrderId: orderId, status: "PENDING" },
        data: { status: "FAILED" },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing error." },
      { status: 500 }
    );
  }
}
