import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getRazorpayClient, isRazorpayConfigured } from "@/lib/booking-service";
import {
  generateShortReference,
  getIndiaMemberships,
  getPreviewState,
  getYogaBatches,
} from "@/lib/platform-store";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(191),
  phone: z.string().trim().min(6).max(40),
  city: z.string().trim().min(2).max(100),
  batchId: z.string().min(1),
  planId: z.string().min(1),
  preferredMode: z.string().trim().min(2).max(40),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill all required India class registration fields." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const [plans, batches, dbReady] = await Promise.all([
      getIndiaMemberships(false),
      getYogaBatches(false),
      isDatabaseAvailable(),
    ]);

    const plan = plans.find((p) => p.id === input.planId);
    const batch = batches.find((b) => b.id === input.batchId);
    if (!plan) {
      return NextResponse.json(
        { error: "Selected membership plan not found." },
        { status: 404 }
      );
    }

    const registrationRef = generateShortReference("IND");
    const razorpayConfigured = isRazorpayConfigured();
    const razorpay = getRazorpayClient();
    let razorpayOrderId: string;
    let mode: "live" | "preview" = "preview";

    if (razorpayConfigured && razorpay) {
      const order = await razorpay.orders.create({
        amount: plan.priceInrMinor,
        currency: "INR",
        receipt: registrationRef,
        notes: {
          planName: plan.name,
          batchTitle: batch?.title ?? "",
        },
      });
      razorpayOrderId = order.id;
      mode = "live";
    } else {
      razorpayOrderId = `order_ind_preview_${crypto.randomBytes(6).toString("hex")}`;
    }

    if (dbReady) {
      const created = await prisma.classRegistration.create({
        data: {
          registrationRef,
          fullName: input.fullName,
          email: input.email.toLowerCase(),
          phone: input.phone,
          city: input.city,
          batchId: batch?.id ?? null,
          planId: plan.id,
          preferredMode: input.preferredMode,
          amountInrMinor: plan.priceInrMinor,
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
        amountInrMinor: plan.priceInrMinor,
        planName: plan.name,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      });
    }

    const registrationId = `ind_${crypto.randomUUID()}`;
    getPreviewState().classRegistrations.unshift({
      id: registrationId,
      registrationRef,
      fullName: input.fullName,
      email: input.email.toLowerCase(),
      phone: input.phone,
      city: input.city,
      batchId: batch?.id ?? null,
      batchTitle: batch?.title,
      planId: plan.id,
      planName: plan.name,
      preferredMode: input.preferredMode,
      amountInrMinor: plan.priceInrMinor,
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
      amountInrMinor: plan.priceInrMinor,
      planName: plan.name,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
    });
  } catch (error) {
    console.error("India class register error:", error);
    return NextResponse.json(
      { error: "Unable to create registration order." },
      { status: 500 }
    );
  }
}
