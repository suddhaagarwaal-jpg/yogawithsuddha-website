import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiryRecord } from "@/lib/platform-store";

const enquirySchema = z.object({
  enquiryType: z.enum([
    "COACHING",
    "EMOTIONAL_SUPPORT",
    "CORPORATE_TRAINING",
    "INDIA_CLASSES",
    "GENERAL",
  ]),
  fullName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(191),
  phone: z.string().trim().max(40).optional(),
  country: z.string().trim().max(80).optional(),
  organisation: z.string().trim().max(160).optional(),
  audienceSize: z.string().trim().max(60).optional(),
  deliveryMode: z.string().trim().max(60).optional(),
  durationPreference: z.string().trim().max(80).optional(),
  moduleCategories: z.array(z.string().max(100)).optional(),
  message: z.string().trim().min(4).max(3000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please complete all required enquiry fields.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { record, persistedToDatabase } = await createEnquiryRecord(
      parsed.data
    );

    return NextResponse.json({
      ok: true,
      reference: record.reference,
      persistedToDatabase,
    });
  } catch (error) {
    console.error("Enquiry submit error:", error);
    return NextResponse.json(
      { error: "Unable to submit enquiry right now." },
      { status: 500 }
    );
  }
}
