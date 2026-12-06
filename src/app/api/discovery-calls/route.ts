import { NextResponse } from "next/server";
import { z } from "zod";
import { createDiscoveryCallRecord } from "@/lib/platform-store";

const discoveryCallSchema = z.object({
  fullName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(191),
  country: z.string().trim().min(2).max(80),
  whatsappCode: z.string().trim().regex(/^\+\d{1,4}$/),
  whatsappNumber: z.string().trim().regex(/^[0-9\s\-()]{6,20}$/),
  timezone: z.string().trim().min(2).max(80),
  preferredSlot: z.string().trim().min(2).max(120),
  preferredDate: z.string().trim().max(40).optional(),
  serviceInterest: z.string().trim().min(2).max(120),
  goals: z.string().trim().max(1500).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = discoveryCallSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please check your discovery call details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { record, persistedToDatabase } = await createDiscoveryCallRecord(
      parsed.data
    );

    return NextResponse.json({
      ok: true,
      reference: record.reference,
      persistedToDatabase,
    });
  } catch (error) {
    console.error("Discovery call error:", error);
    return NextResponse.json(
      { error: "Unable to record discovery call request." },
      { status: 500 }
    );
  }
}
