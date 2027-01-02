import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiryRecord } from "@/lib/platform-store";
import { sendEnquiryAlert } from "@/lib/enquiry-alert";

const enquirySchema = z.object({
  enquiryType: z.enum([
    "COACHING",
    "EMOTIONAL_SUPPORT",
    "CORPORATE_TRAINING",
    "INDIA_CLASSES",
    "GENERAL",
  ]),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  organisation: z.string().trim().max(160).optional().or(z.literal("")),
  audienceSize: z.string().trim().max(60).optional().or(z.literal("")),
  deliveryMode: z.string().trim().max(60).optional().or(z.literal("")),
  durationPreference: z.string().trim().max(60).optional().or(z.literal("")),
  moduleCategories: z.array(z.string().max(80)).max(12).optional(),
  message: z.string().trim().min(10).max(4000),
});

export async function POST(request: Request) {
  try {
    const payload = enquirySchema.parse(await request.json());
    const { record, persistedToDatabase } = await createEnquiryRecord({
      enquiryType: payload.enquiryType,
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone || undefined,
      country: payload.country || undefined,
      organisation: payload.organisation || undefined,
      audienceSize: payload.audienceSize || undefined,
      deliveryMode: payload.deliveryMode || undefined,
      durationPreference: payload.durationPreference || undefined,
      moduleCategories: payload.moduleCategories ?? [],
      message: payload.message,
    });

    const alert = await sendEnquiryAlert({
      subject: `New website enquiry — ${record.fullName} (${record.reference})`,
      replyTo: record.email,
      databaseSaveFailed: !persistedToDatabase,
      lines: [
        ["Reference", record.reference],
        ["Type", record.enquiryType],
        ["Name", record.fullName],
        ["Email", record.email],
        ["Phone/WhatsApp", record.phone],
        ["Country", record.country],
        ["Organisation", record.organisation],
        ["Audience size", record.audienceSize],
        ["Delivery mode", record.deliveryMode],
        ["Duration preference", record.durationPreference],
        ["Modules", record.moduleCategories?.join(", ")],
        ["Message", record.message],
      ],
    });

    if (!persistedToDatabase && !alert.delivered) {
      // Nothing was saved anywhere — never show the visitor a false success.
      return NextResponse.json(
        {
          error:
            "Sorry, we could not save your enquiry just now. Please message us on WhatsApp instead so we don't miss you: https://wa.me/919428360206",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      reference: record.reference,
      persistedToDatabase,
      alertDelivered: alert.delivered,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please complete the required fields correctly." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "We could not save your enquiry right now. Please try WhatsApp." },
      { status: 500 }
    );
  }
}
