import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin-auth";
import {
  deleteTestimonialItem,
  getPreviewState,
  updateMeetSuddhaImagesConfig,
  upsertCredentialItem,
  upsertTestimonialItem,
} from "@/lib/platform-store";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { istDateTimeToUtcDate } from "@/lib/timezone-slots";
import {
  getPreviewTrialState,
  getPricingCatalog,
  updatePricingCatalog,
} from "@/lib/trial-booking-service";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_pricing_catalog"),
    privateCoaching: z.object({
      weeksDuration: z.number().int().min(1).max(52),
      sessionsPerWeek: z.number().int().min(1).max(7),
      totalSessions: z.number().int().min(1).max(200),
      sessionDurationMin: z.number().int().min(15).max(180),
      pricesMinor: z.object({
        USA: z.number().int().positive(),
        UK: z.number().int().positive(),
        AUSTRALIA: z.number().int().positive(),
        UAE: z.number().int().positive(),
        INDIA: z.number().int().positive(),
      }),
    }),
    trialSession: z.object({
      durationMin: z.number().int().min(15).max(120),
      creditPolicyEnabled: z.boolean(),
      creditWindowDays: z.number().int().min(1).max(30),
      oneTrialPerNewClient: z.boolean(),
      pricesMinor: z.object({
        USA: z.number().int().positive(),
        UK: z.number().int().positive(),
        AUSTRALIA: z.number().int().positive(),
        UAE: z.number().int().positive(),
        INDIA: z.number().int().positive(),
      }),
    }),
    internationalGroup: z.object({
      oneMonthPricesMinor: z.object({
        USA: z.number().int().positive(),
        UK: z.number().int().positive(),
        AUSTRALIA: z.number().int().positive(),
        UAE: z.number().int().positive(),
      }),
      threeMonthPricesMinor: z.object({
        USA: z.number().int().positive(),
        UK: z.number().int().positive(),
        AUSTRALIA: z.number().int().positive(),
        UAE: z.number().int().positive(),
      }),
    }),
    indiaGroupBatches: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        timeIst: z.string(),
        genderRestriction: z.enum(["UNISEX", "FEMALE_ONLY"]),
        offlineOneMonthInrMinor: z.number().int().positive(),
        offlineThreeMonthsInrMinor: z.number().int().positive(),
        onlineOneMonthAvailable: z.boolean(),
        onlineOneMonthInrMinor: z.number().int().positive().nullable(),
        onlineThreeMonthsInrMinor: z.number().int().positive(),
        locationLabel: z.string(),
        isActive: z.boolean(),
      })
    ),
  }),
  z.object({
    action: z.literal("save_availability_rule"),
    weekday: z.number().int().min(0).max(6),
    startTimeIst: z.string().regex(/^\d{2}:\d{2}$/),
    endTimeIst: z.string().regex(/^\d{2}:\d{2}$/),
    slotDurationMin: z.number().int().min(15).max(120),
    bufferMin: z.number().int().min(0).max(60),
    isEnabled: z.boolean(),
  }).refine((r) => r.startTimeIst < r.endTimeIst, {
    message: "Start time must be before end time.",
  }),
  z.object({
    action: z.literal("add_blocked_date"),
    dateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTimeIst: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
    endTimeIst: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
    reason: z.string().min(1).max(180),
    isHoliday: z.boolean(),
  }),
  z.object({
    action: z.literal("remove_blocked_date"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("add_custom_slot"),
    dateStr: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTimeIst: z.string().regex(/^\d{2}:\d{2}$/),
  }),
  z.object({
    action: z.literal("remove_custom_slot"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("manage_trial_booking"),
    id: z.string().min(1),
    status: z
      .enum(["PENDING", "CONFIRMED", "CANCELLED", "RESCHEDULED"])
      .optional(),
    meetingLink: z.string().max(255).optional(),
    rescheduleDateIst: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    rescheduleTimeIst: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    adminOverrideRepeat: z.boolean().optional(),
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
    mediaUrl: z.string().max(255).nullable().optional(),
    posterUrl: z.string().max(255).nullable().optional(),
    isPlaceholder: z.boolean(),
    isPublished: z.boolean(),
  }),
  z.object({
    action: z.literal("delete_testimonial"),
    id: z.string().min(1),
  }),
  z.object({
    action: z.literal("update_meet_suddha_images"),
    image1Url: z.string().max(255).nullable().optional(),
    image2Url: z.string().max(255).nullable().optional(),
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
  const session = await getAdminSession();
  if (!session.authenticated) {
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

    // Enforce RBAC: STAFF cannot alter pricing catalog or credentials
    if (
      session.role === "STAFF" &&
      (data.action === "update_pricing_catalog" ||
        data.action === "upsert_credential")
    ) {
      return NextResponse.json(
        { error: "SUPER_ADMIN role required to edit pricing or credentials." },
        { status: 403 }
      );
    }

    switch (data.action) {
      case "update_pricing_catalog": {
        const current = await getPricingCatalog();
        const updated = await updatePricingCatalog({
          privateCoaching: {
            ...current.privateCoaching,
            ...data.privateCoaching,
            scheduleSummary: `Monday to Friday • ${data.privateCoaching.sessionsPerWeek} sessions per week • ${data.privateCoaching.weeksDuration} weeks`,
          },
          trialSession: {
            ...current.trialSession,
            ...data.trialSession,
          },
          internationalGroup: {
            ...current.internationalGroup,
            ...data.internationalGroup,
          },
          indiaGroupBatches: data.indiaGroupBatches,
        });
        return NextResponse.json({ ok: true, catalog: updated });
      }

      case "save_availability_rule": {
        if (!dbReady) {
          const rules = getPreviewTrialState().rules;
          const idx = rules.findIndex((r) => r.weekday === data.weekday);
          if (idx >= 0) {
            rules[idx] = { ...rules[idx], ...data };
          }
          return NextResponse.json({ ok: true });
        }
        await prisma.availabilityRule.upsert({
          where: { weekday: data.weekday },
          update: {
            startTimeIst: data.startTimeIst,
            endTimeIst: data.endTimeIst,
            slotDurationMin: data.slotDurationMin,
            bufferMin: data.bufferMin,
            isEnabled: data.isEnabled,
          },
          create: {
            weekday: data.weekday,
            startTimeIst: data.startTimeIst,
            endTimeIst: data.endTimeIst,
            slotDurationMin: data.slotDurationMin,
            bufferMin: data.bufferMin,
            isEnabled: data.isEnabled,
          },
        });
        return NextResponse.json({ ok: true });
      }

      case "add_blocked_date": {
        if (!dbReady) {
          getPreviewTrialState().blockedDates.push({
            id: `blk_${crypto.randomBytes(4).toString("hex")}`,
            dateStr: data.dateStr,
            startTimeIst: data.startTimeIst ?? null,
            endTimeIst: data.endTimeIst ?? null,
            reason: data.reason,
            isHoliday: data.isHoliday,
          });
          return NextResponse.json({ ok: true });
        }
        await prisma.blockedDate.create({
          data: {
            dateStr: data.dateStr,
            startTimeIst: data.startTimeIst ?? null,
            endTimeIst: data.endTimeIst ?? null,
            reason: data.reason,
            isHoliday: data.isHoliday,
          },
        });
        return NextResponse.json({ ok: true });
      }

      case "remove_blocked_date": {
        if (!dbReady) {
          const st = getPreviewTrialState();
          st.blockedDates = st.blockedDates.filter((b) => b.id !== data.id);
          return NextResponse.json({ ok: true });
        }
        await prisma.blockedDate.delete({ where: { id: data.id } });
        return NextResponse.json({ ok: true });
      }

      case "add_custom_slot": {
        if (!dbReady) {
          const st = getPreviewTrialState();
          if (
            !st.customSlots.some(
              (s) =>
                s.dateStr === data.dateStr && s.startTimeIst === data.startTimeIst
            )
          ) {
            st.customSlots.push({
              id: `cs_${crypto.randomBytes(4).toString("hex")}`,
              dateStr: data.dateStr,
              startTimeIst: data.startTimeIst,
              isActive: true,
            });
          }
          return NextResponse.json({ ok: true });
        }
        await prisma.customSlot.upsert({
          where: {
            dateStr_startTimeIst: {
              dateStr: data.dateStr,
              startTimeIst: data.startTimeIst,
            },
          },
          update: { isActive: true },
          create: {
            dateStr: data.dateStr,
            startTimeIst: data.startTimeIst,
            isActive: true,
          },
        });
        return NextResponse.json({ ok: true });
      }

      case "remove_custom_slot": {
        if (!dbReady) {
          const st = getPreviewTrialState();
          st.customSlots = st.customSlots.filter((c) => c.id !== data.id);
          return NextResponse.json({ ok: true });
        }
        await prisma.customSlot.delete({ where: { id: data.id } });
        return NextResponse.json({ ok: true });
      }

      case "manage_trial_booking": {
        let newStartUtc: Date | undefined;
        let newEndUtc: Date | undefined;
        if (data.rescheduleDateIst && data.rescheduleTimeIst) {
          newStartUtc = istDateTimeToUtcDate(
            data.rescheduleDateIst,
            data.rescheduleTimeIst
          );
          newEndUtc = new Date(newStartUtc.getTime() + 60 * 60 * 1000);
        }

        if (!dbReady) {
          const rec = getPreviewTrialState().trialBookings.find(
            (b) => b.id === data.id
          );
          if (!rec) {
            return NextResponse.json(
              { error: "Booking not found." },
              { status: 404 }
            );
          }
          if (data.status) rec.status = data.status;
          if (data.meetingLink !== undefined) rec.meetingLink = data.meetingLink;
          if (data.adminOverrideRepeat !== undefined) {
            rec.adminOverrideRepeat = data.adminOverrideRepeat;
          }
          if (newStartUtc && newEndUtc && data.rescheduleDateIst && data.rescheduleTimeIst) {
            rec.slotStartUtc = newStartUtc.toISOString();
            rec.slotEndUtc = newEndUtc.toISOString();
            rec.slotDateIst = data.rescheduleDateIst;
            rec.slotTimeIst = data.rescheduleTimeIst;
            rec.status = "RESCHEDULED";
          }
          return NextResponse.json({ ok: true });
        }

        await prisma.trialBooking.update({
          where: { id: data.id },
          data: {
            ...(data.status ? { status: data.status } : {}),
            ...(data.meetingLink !== undefined
              ? { meetingLink: data.meetingLink }
              : {}),
            ...(data.adminOverrideRepeat !== undefined
              ? { adminOverrideRepeat: data.adminOverrideRepeat }
              : {}),
            ...(newStartUtc &&
            newEndUtc &&
            data.rescheduleDateIst &&
            data.rescheduleTimeIst
              ? {
                  slotStartUtc: newStartUtc,
                  slotEndUtc: newEndUtc,
                  slotDateIst: data.rescheduleDateIst,
                  slotTimeIst: data.rescheduleTimeIst,
                  status: "RESCHEDULED",
                }
              : {}),
          },
        });
        return NextResponse.json({ ok: true });
      }

      case "upsert_credential": {
        const cred = await upsertCredentialItem(data);
        return NextResponse.json({ ok: true, credential: cred });
      }

      case "upsert_testimonial": {
        const testimonial = await upsertTestimonialItem(data);
        return NextResponse.json({ ok: true, testimonial });
      }

      case "delete_testimonial": {
        await deleteTestimonialItem(data.id);
        return NextResponse.json({ ok: true });
      }

      case "update_meet_suddha_images": {
        const meetSuddhaImages = await updateMeetSuddhaImagesConfig({
          image1Url: data.image1Url,
          image2Url: data.image2Url,
        });
        return NextResponse.json({ ok: true, meetSuddhaImages });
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
