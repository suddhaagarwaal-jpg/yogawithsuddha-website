import { NextResponse } from "next/server";
import { z } from "zod";
import { createDiscoveryCallRecord } from "@/lib/platform-store";
import { sendEnquiryAlert } from "@/lib/enquiry-alert";

const discoveryCallSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
  country: z.string().trim().min(2).max(80),
  whatsappCode: z.string().trim().regex(/^\+?[0-9]{1,4}$/),
  whatsappNumber: z.string().trim().regex(/^[0-9 ()-]{6,20}$/),
  timezone: z.string().trim().min(2).max(80),
  preferredSlot: z.string().trim().min(2).max(120),
  preferredDate: z.string().trim().max(40).optional().or(z.literal("")),
  serviceInterest: z.string().trim().min(2).max(160),
  goals: z.string().trim().max(1500).optional().or(z.literal("")),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = discoveryCallSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields correctly." },
        { status: 400 }
      );
    }

    const { record, persistedToDatabase } = await createDiscoveryCallRecord({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      country: parsed.data.country,
      whatsappCode: parsed.data.whatsappCode,
      whatsappNumber: parsed.data.whatsappNumber,
      timezone: parsed.data.timezone,
      preferredSlot: parsed.data.preferredSlot,
      preferredDate: parsed.data.preferredDate || undefined,
      serviceInterest: parsed.data.serviceInterest,
      goals: parsed.data.goals || undefined,
    });

    const alert = await sendEnquiryAlert({
      subject: `New discovery call request — ${record.fullName} (${record.reference})`,
      replyTo: record.email,
      databaseSaveFailed: !persistedToDatabase,
      lines: [
        ["Reference", record.reference],
        ["Name", record.fullName],
        ["Email", record.email],
        ["Country", record.country],
        ["WhatsApp", `${record.whatsappCode} ${record.whatsappNumber}`],
        ["Timezone", record.timezone],
        ["Preferred slot", record.preferredSlot],
        ["Preferred date", record.preferredDate],
        ["Interested in", record.serviceInterest],
        ["Goals", record.goals],
      ],
    });

    if (!persistedToDatabase && !alert.delivered) {
      // Nothing was saved anywhere — never show the visitor a false success.
      return NextResponse.json(
        {
          error:
            "Sorry, we could not save your request just now. Please message us on WhatsApp instead so we don't miss you: https://wa.me/919428360206",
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
  } catch {
    return NextResponse.json(
      { error: "We could not save your request right now. Please try WhatsApp." },
      { status: 500 }
    );
  }
}
