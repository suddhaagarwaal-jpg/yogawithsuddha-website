import { NextResponse } from "next/server";
import { getPreviewStore, paymentFailedSchema } from "@/lib/booking-service";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = paymentFailedSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid failure report payload." },
        { status: 400 }
      );
    }

    const { bookingId, razorpayOrderId, reason } = parsed.data;
    const dbReady = await isDatabaseAvailable();

    if (dbReady) {
      await prisma.$transaction([
        prisma.payment.updateMany({
          where: {
            bookingId,
            razorpayOrderId,
            status: "CREATED",
          },
          data: {
            status: "FAILED",
            failureReason: reason || "Payment cancelled or failed at checkout",
          },
        }),
        prisma.booking.updateMany({
          where: {
            id: bookingId,
            status: "PENDING",
          },
          data: {
            status: "FAILED",
          },
        }),
      ]);
    } else {
      const record = getPreviewStore().get(bookingId);
      if (record && record.status === "PENDING") {
        record.status = "FAILED";
      }
    }

    return NextResponse.json({ recorded: true });
  } catch (error) {
    console.error("Record failed payment error:", error);
    return NextResponse.json(
      { error: "Unable to record payment failure." },
      { status: 500 }
    );
  }
}
