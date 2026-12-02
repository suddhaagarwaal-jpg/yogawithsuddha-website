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
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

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
    const programs = await getActivePrograms();
    const selectedProgram = programs.find((p) => p.slug === input.programSlug);

    if (!selectedProgram) {
      return NextResponse.json(
        { error: "Selected program was not found." },
        { status: 404 }
      );
    }

    // Authoritative server-side price lookup (never trust client-submitted price)
    const amountMinor = selectedProgram.pricesMinor[input.currency];
    if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
      return NextResponse.json(
        { error: `Pricing is not configured for ${input.currency}.` },
        { status: 422 }
      );
    }

    const bookingReference = generateBookingReference();
    const dbReady = await isDatabaseAvailable();
    const razorpayReady = isRazorpayConfigured();
    const razorpay = getRazorpayClient();

    let razorpayOrderId: string;
    let mode: "live" | "preview" = "preview";

    if (razorpayReady && razorpay) {
      try {
        const order = await razorpay.orders.create({
          amount: amountMinor,
          currency: input.currency,
          receipt: bookingReference,
          notes: {
            programSlug: selectedProgram.slug,
            programName: selectedProgram.name,
            country: input.country,
            timezone: input.clientTimezone,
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
              "Unable to create Razorpay order for the selected currency. Please confirm international currency activation in your Razorpay dashboard or try another currency.",
            details: errorMessage,
          },
          { status: 422 }
        );
      }
    } else {
      // Local preview order ID when Razorpay keys are not yet configured in .env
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

        const dbProgram = await tx.program.findUnique({
          where: { slug: selectedProgram.slug },
          select: { id: true },
        });

        const booking = await tx.booking.create({
          data: {
            bookingReference,
            customerId: customer.id,
            programId: dbProgram?.id ?? null,
            programSlug: selectedProgram.slug,
            programName: selectedProgram.name,
            preferredTime: input.preferredTime,
            clientTimezone: input.clientTimezone,
            preferredStartDate: input.preferredStartDate || null,
            message: input.message || null,
            currency: input.currency,
            amountMinor,
            status: "PENDING",
          },
        });

        await tx.payment.create({
          data: {
            bookingId: booking.id,
            customerId: customer.id,
            provider: "razorpay",
            razorpayOrderId,
            amountMinor,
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
        amountMinor,
        currency: input.currency,
        programName: selectedProgram.name,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || null,
      });
    }

    // Preview store fallback when MySQL is not yet connected
    const bookingId = `prev_${crypto.randomUUID()}`;
    getPreviewStore().set(bookingId, {
      bookingId,
      bookingReference,
      customerName: input.fullName,
      email: input.email.toLowerCase(),
      country: input.country,
      whatsappFull: `${input.whatsappCode} ${input.whatsappNumber}`,
      programSlug: selectedProgram.slug,
      programName: selectedProgram.name,
      preferredTime: input.preferredTime,
      clientTimezone: input.clientTimezone,
      currency: input.currency,
      amountMinor,
      razorpayOrderId,
      status: "PENDING",
    });

    return NextResponse.json({
      mode,
      persistedToDatabase: false,
      bookingId,
      bookingReference,
      razorpayOrderId,
      amountMinor,
      currency: input.currency,
      programName: selectedProgram.name,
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
