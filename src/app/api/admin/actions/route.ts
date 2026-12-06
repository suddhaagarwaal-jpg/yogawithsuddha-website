import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getPreviewState,
  updateWellnessCoachingConfig,
  upsertCredentialItem,
  upsertMembershipPlan,
  upsertTestimonialItem,
  upsertYogaBatch,
} from "@/lib/platform-store";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_wellness_config"),
    title: z.string().min(2).max(160),
    subtitle: z.string().min(2).max(500),
    priceUsdMinor: z.number().int().positive(),
    priceGbpMinor: z.number().int().positive(),
    priceAudMinor: z.number().int().positive(),
    priceInrMinor: z.number().int().positive(),
    isPriceEditableNote: z.string().max(400),
  }),
  z.object({
    action: z.literal("upsert_credential"),
    id: z.string().optional(),
    title: z.string().min(2).max(180),
    category: z.enum([
      "YOGA_WELLNESS",
      "LEADERSHIP_TRAINING",
      "COACHING_MINDSET",
      "MEDITATION_PRACTICE",
    ]),
    issuer: z.string().min(2).max(180),
    dateLabel: z.string().min(2).max(80),
    certificateNo: z.string().max(80).optional(),
    description: z.string().min(2).max(1000),
    imageUrl: z.string().max(255).optional(),
    isEventPhoto: z.boolean().optional(),
    isPublished: z.boolean(),
  }),
  z.object({
    action: z.literal("upsert_testimonial"),
    id: z.string().optional(),
    clientName: z.string().min(2).max(140),
    location: z.string().min(2).max(120),
    programTaken: z.string().max(160),
    quote: z.string().min(5).max(1500),
    mediaType: z.enum(["text", "video", "image"]),
    mediaUrl: z.string().max(255).optional(),
    isPlaceholder: z.boolean(),
    isPublished: z.boolean(),
  }),
  z.object({
    action: z.literal("upsert_batch"),
    id: z.string().optional(),
    title: z.string().min(2).max(140),
    mode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]),
    daysLabel: z.string().min(2).max(120),
    timeLabel: z.string().min(2).max(100),
    locationLabel: z.string().min(2).max(160),
    levelLabel: z.string().min(2).max(100),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("upsert_membership"),
    id: z.string().optional(),
    name: z.string().min(2).max(140),
    durationMonths: z.number().int().min(1).max(24),
    billingLabel: z.string().min(2).max(80),
    priceInrMinor: z.number().int().positive(),
    mode: z.enum(["ONLINE", "OFFLINE", "HYBRID"]),
    features: z.array(z.string()).min(1),
    isPopular: z.boolean(),
    isActive: z.boolean(),
  }),
  z.object({
    action: z.literal("increment_attendance"),
    registrationId: z.string().min(1),
  }),
  z.object({
    action: z.literal("update_lead_status"),
    kind: z.enum(["discovery_call", "enquiry"]),
    id: z.string().min(1),
    status: z.string().min(2).max(32),
  }),
]);

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid admin action payload.",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const dbReady = await isDatabaseAvailable();

    switch (data.action) {
      case "update_wellness_config": {
        const updated = await updateWellnessCoachingConfig({
          title: data.title,
          subtitle: data.subtitle,
          priceUsdMinor: data.priceUsdMinor,
          priceGbpMinor: data.priceGbpMinor,
          priceAudMinor: data.priceAudMinor,
          priceInrMinor: data.priceInrMinor,
          isPriceEditableNote: data.isPriceEditableNote,
        });
        return NextResponse.json({ ok: true, wellnessConfig: updated });
      }
      case "upsert_credential": {
        const cred = await upsertCredentialItem(data);
        return NextResponse.json({ ok: true, credential: cred });
      }
      case "upsert_testimonial": {
        const testimonial = await upsertTestimonialItem(data);
        return NextResponse.json({ ok: true, testimonial });
      }
      case "upsert_batch": {
        const batch = await upsertYogaBatch({
          ...data,
          timezone: "Asia/Kolkata",
        });
        return NextResponse.json({ ok: true, batch });
      }
      case "upsert_membership": {
        const plan = await upsertMembershipPlan(data);
        return NextResponse.json({ ok: true, plan });
      }
      case "increment_attendance": {
        if (dbReady) {
          const updated = await prisma.classRegistration.update({
            where: { id: data.registrationId },
            data: { attendanceCount: { increment: 1 } },
          });
          return NextResponse.json({
            ok: true,
            attendanceCount: updated.attendanceCount,
          });
        }
        const rec = getPreviewState().classRegistrations.find(
          (r) => r.id === data.registrationId
        );
        if (rec) rec.attendanceCount += 1;
        return NextResponse.json({
          ok: true,
          attendanceCount: rec?.attendanceCount ?? 0,
        });
      }
      case "update_lead_status": {
        if (dbReady) {
          if (data.kind === "discovery_call") {
            await prisma.discoveryCall.update({
              where: { id: data.id },
              data: { status: data.status },
            });
          } else {
            await prisma.enquiry.update({
              where: { id: data.id },
              data: { status: data.status },
            });
          }
          return NextResponse.json({ ok: true });
        }
        const state = getPreviewState();
        if (data.kind === "discovery_call") {
          const found = state.discoveryCalls.find((d) => d.id === data.id);
          if (found) found.status = data.status;
        } else {
          const found = state.enquiries.find((e) => e.id === data.id);
          if (found) found.status = data.status;
        }
        return NextResponse.json({ ok: true });
      }
    }
  } catch (error) {
    console.error("Admin action error:", error);
    return NextResponse.json(
      { error: "Failed to apply admin update." },
      { status: 500 }
    );
  }
}
