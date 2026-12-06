import { NextResponse } from "next/server";
import { z } from "zod";
import {
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "@/lib/booking-service";
import { getPreviewState } from "@/lib/platform-store";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

const verifySchema = z.object({
  registrationId: z.string().min(1),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
  previewMode: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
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
        return NextResponse.json(
          { error: "Signature verification failed." },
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
      const reg = await prisma.classRegistration.findUnique({
        where: { id: input.registrationId },
      });
      if (!reg || reg.razorpayOrderId !== input.razorpayOrderId) {
        return NextResponse.json(
          { error: "Registration record not found." },
          { status: 404 }
        );
      }
      if (reg.paymentStatus === "PAID") {
        return NextResponse.json({
          verified: true,
          alreadyProcessed: true,
          registrationRef: reg.registrationRef,
          razorpayPaymentId: reg.razorpayPaymentId,
        });
      }

      await prisma.classRegistration.update({
        where: { id: reg.id },
        data: {
          paymentStatus: "PAID",
          membershipStatus: "ACTIVE",
          razorpayPaymentId: input.razorpayPaymentId,
        },
      });

      return NextResponse.json({
        verified: true,
        alreadyProcessed: false,
        registrationRef: reg.registrationRef,
        razorpayPaymentId: input.razorpayPaymentId,
      });
    }

    const rec = getPreviewState().classRegistrations.find(
      (r) =>
        r.id === input.registrationId &&
        r.razorpayOrderId === input.razorpayOrderId
    );
    if (!rec) {
      return NextResponse.json(
        { error: "Registration session not found." },
        { status: 404 }
      );
    }
    rec.paymentStatus = "PAID";
    rec.membershipStatus = "ACTIVE";
    rec.razorpayPaymentId = input.razorpayPaymentId;

    return NextResponse.json({
      verified: true,
      registrationRef: rec.registrationRef,
      razorpayPaymentId: rec.razorpayPaymentId,
    });
  } catch (error) {
    console.error("India class verify error:", error);
    return NextResponse.json(
      { error: "Unable to verify payment." },
      { status: 500 }
    );
  }
}
