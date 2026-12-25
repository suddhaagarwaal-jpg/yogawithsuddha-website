import crypto from "crypto";
import { Prisma } from "@prisma/client";
import {
  DEFAULT_PRICING_CATALOG,
  MARKET_COUNTRIES,
  type MarketCountryCode,
  type PricingCatalogConfig,
} from "@/lib/pricing-config";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import {
  addDaysToDateStr,
  type AvailabilityRuleItem,
  type BlockedDateItem,
  computeAvailableSlotsForDate,
  type ComputedTimeSlot,
  type CustomSlotItem,
  DEFAULT_AVAILABILITY_RULES,
  getIstTodayStr,
  mergeAvailabilityRules,
  isUtcRangeBlockedByGroupClassIst,
} from "@/lib/timezone-slots";

export interface TrialBookingRecord {
  id: string;
  bookingReference: string;
  fullName: string;
  email: string;
  country: string;
  marketCode: MarketCountryCode;
  whatsappCode: string;
  whatsappNumber: string;
  clientTimezone: string;
  slotStartUtc: string;
  slotEndUtc: string;
  slotDateIst: string;
  slotTimeIst: string;
  goal: string;
  notes?: string | null;
  currency: string;
  amountMinor: number;
  status: "PENDING" | "CONFIRMED" | "FAILED" | "CANCELLED" | "RESCHEDULED";
  meetingLink?: string | null;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  verifiedAt?: string | null;
  adminOverrideRepeat: boolean;
  creditAppliedBookingId?: string | null;
  createdAt: string;
}

interface PreviewTrialState {
  catalog: PricingCatalogConfig;
  rules: AvailabilityRuleItem[];
  blockedDates: BlockedDateItem[];
  customSlots: CustomSlotItem[];
  trialBookings: TrialBookingRecord[];
}

const globalForTrial = globalThis as unknown as {
  ywsTrialState: PreviewTrialState | undefined;
};

export function getPreviewTrialState(): PreviewTrialState {
  if (!globalForTrial.ywsTrialState) {
    globalForTrial.ywsTrialState = {
      catalog: structuredClone(DEFAULT_PRICING_CATALOG),
      rules: structuredClone(DEFAULT_AVAILABILITY_RULES),
      blockedDates: [],
      customSlots: [],
      trialBookings: [],
    };
  }
  return globalForTrial.ywsTrialState;
}

export async function getPricingCatalog(): Promise<PricingCatalogConfig> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    return getPreviewTrialState().catalog;
  }
  const setting = await prisma.siteSetting.findUnique({
    where: { key: "pricing_catalog" },
  });
  if (!setting) return DEFAULT_PRICING_CATALOG;
  const saved = setting.valueJson as Partial<PricingCatalogConfig>;
  return {
    privateCoaching: {
      ...DEFAULT_PRICING_CATALOG.privateCoaching,
      ...(saved.privateCoaching ?? {}),
    },
    trialSession: {
      ...DEFAULT_PRICING_CATALOG.trialSession,
      ...(saved.trialSession ?? {}),
    },
    internationalGroup: {
      ...DEFAULT_PRICING_CATALOG.internationalGroup,
      ...(saved.internationalGroup ?? {}),
    },
    indiaGroupBatches:
      saved.indiaGroupBatches && saved.indiaGroupBatches.length > 0
        ? saved.indiaGroupBatches
        : DEFAULT_PRICING_CATALOG.indiaGroupBatches,
  };
}

export async function updatePricingCatalog(
  patch: Partial<PricingCatalogConfig>
): Promise<PricingCatalogConfig> {
  const current = await getPricingCatalog();
  const next: PricingCatalogConfig = {
    privateCoaching: {
      ...current.privateCoaching,
      ...(patch.privateCoaching ?? {}),
    },
    trialSession: {
      ...current.trialSession,
      ...(patch.trialSession ?? {}),
    },
    internationalGroup: {
      ...current.internationalGroup,
      ...(patch.internationalGroup ?? {}),
    },
    indiaGroupBatches:
      patch.indiaGroupBatches ?? current.indiaGroupBatches,
  };

  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    getPreviewTrialState().catalog = next;
    return next;
  }

  await prisma.siteSetting.upsert({
    where: { key: "pricing_catalog" },
    update: { valueJson: next as unknown as Prisma.InputJsonValue },
    create: {
      key: "pricing_catalog",
      valueJson: next as unknown as Prisma.InputJsonValue,
    },
  });
  return next;
}

export async function getAvailabilityData(): Promise<{
  rules: AvailabilityRuleItem[];
  blockedDates: BlockedDateItem[];
  customSlots: CustomSlotItem[];
  bookedRanges: Array<{ startUtc: Date; endUtc: Date }>;
}> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const state = getPreviewTrialState();
    const now = Date.now();
    // Hold PENDING slots for 15 minutes during checkout; lock CONFIRMED/RESCHEDULED permanently
    const bookedRanges = state.trialBookings
      .filter(
        (b) =>
          b.status === "CONFIRMED" ||
          b.status === "RESCHEDULED" ||
          (b.status === "PENDING" &&
            now - new Date(b.createdAt).getTime() < 15 * 60 * 1000)
      )
      .map((b) => ({
        startUtc: new Date(b.slotStartUtc),
        endUtc: new Date(b.slotEndUtc),
      }));
    return {
      rules: mergeAvailabilityRules(state.rules),
      blockedDates: state.blockedDates,
      customSlots: state.customSlots,
      bookedRanges,
    };
  }

  const fifteenMinAgo = new Date(Date.now() - 15 * 60 * 1000);
  const [rules, blockedDates, customSlots, activeBookings] = await Promise.all([
    prisma.availabilityRule.findMany({ orderBy: { weekday: "asc" } }),
    prisma.blockedDate.findMany({ orderBy: { dateStr: "asc" } }),
    prisma.customSlot.findMany({ where: { isActive: true } }),
    prisma.trialBooking.findMany({
      where: {
        OR: [
          { status: "CONFIRMED" },
          { status: "RESCHEDULED" },
          {
            AND: [{ status: "PENDING" }, { createdAt: { gt: fifteenMinAgo } }],
          },
        ],
      },
      select: { slotStartUtc: true, slotEndUtc: true },
    }),
  ]);

  return {
    rules: mergeAvailabilityRules(rules),
    blockedDates,
    customSlots,
    bookedRanges: activeBookings.map((b) => ({
      startUtc: b.slotStartUtc,
      endUtc: b.slotEndUtc,
    })),
  };
}

export async function getAvailableSlotsWindow(params: {
  startDateIst?: string;
  days?: number;
  clientTimezone: string;
}): Promise<Record<string, ComputedTimeSlot[]>> {
  const startStr = params.startDateIst || getIstTodayStr();
  const numDays = Math.min(Math.max(params.days ?? 14, 1), 30);
  const { rules, blockedDates, customSlots, bookedRanges } =
    await getAvailabilityData();

  const byDate: Record<string, ComputedTimeSlot[]> = {};
  for (let i = 0; i < numDays; i++) {
    const dateStr = addDaysToDateStr(startStr, i);
    const slots = computeAvailableSlotsForDate({
      dateStr,
      clientTimezone: params.clientTimezone,
      rules,
      blockedDates,
      customSlots,
      bookedUtcRanges: bookedRanges,
    });
    if (slots.length > 0) {
      byDate[dateStr] = slots;
    }
  }
  return byDate;
}

/**
 * Checks whether an email has already completed a trial session (to enforce
 * 1 introductory trial per client unless admin approved repeat) and whether
 * they are eligible for the 7-day Trial Fee Credit toward the 20-Hour Programme.
 */
export async function checkTrialEligibilityAndCredit(params: {
  email: string;
  marketCode: MarketCountryCode;
}): Promise<{
  canBookNewTrial: boolean;
  alreadyCompletedTrial: boolean;
  eligibleForCredit: boolean;
  creditAmountMinor: number;
  creditCurrency: string;
  trialBookingId?: string;
  trialReference?: string;
  creditExpiresAt?: string;
}> {
  const cleanEmail = params.email.trim().toLowerCase();
  const catalog = await getPricingCatalog();
  const market = MARKET_COUNTRIES[params.marketCode];
  const windowMs = catalog.trialSession.creditWindowDays * 24 * 60 * 60 * 1000;
  const dbReady = await isDatabaseAvailable();

  let trials: Array<{
    id: string;
    bookingReference: string;
    status: string;
    currency: string;
    amountMinor: number;
    verifiedAt: Date | null;
    slotStartUtc: Date;
    creditAppliedBookingId: string | null;
    adminOverrideRepeat: boolean;
  }> = [];

  if (!dbReady) {
    trials = getPreviewTrialState()
      .trialBookings.filter((t) => t.email === cleanEmail)
      .map((t) => ({
        id: t.id,
        bookingReference: t.bookingReference,
        status: t.status,
        currency: t.currency,
        amountMinor: t.amountMinor,
        verifiedAt: t.verifiedAt ? new Date(t.verifiedAt) : null,
        slotStartUtc: new Date(t.slotStartUtc),
        creditAppliedBookingId: t.creditAppliedBookingId ?? null,
        adminOverrideRepeat: t.adminOverrideRepeat,
      }));
  } else {
    trials = await prisma.trialBooking.findMany({
      where: { email: cleanEmail },
      orderBy: { createdAt: "desc" },
    });
  }

  const confirmedTrials = trials.filter(
    (t) => t.status === "CONFIRMED" || t.status === "RESCHEDULED"
  );
  const alreadyCompletedTrial = confirmedTrials.length > 0;
  const hasAdminOverride = confirmedTrials.some((t) => t.adminOverrideRepeat);

  const canBookNewTrial =
    !catalog.trialSession.oneTrialPerNewClient ||
    !alreadyCompletedTrial ||
    hasAdminOverride;

  // Check 7-day trial credit eligibility
  const now = Date.now();
  const eligibleTrial = confirmedTrials.find((t) => {
    if (!catalog.trialSession.creditPolicyEnabled) return false;
    if (t.creditAppliedBookingId) return false;
    if (t.currency !== market.currency) return false;
    const baseTime = (t.verifiedAt ?? t.slotStartUtc).getTime();
    return now - baseTime <= windowMs;
  });

  if (eligibleTrial) {
    const expiresAt = new Date(
      (eligibleTrial.verifiedAt ?? eligibleTrial.slotStartUtc).getTime() +
        windowMs
    ).toISOString();
    return {
      canBookNewTrial,
      alreadyCompletedTrial,
      eligibleForCredit: true,
      creditAmountMinor: eligibleTrial.amountMinor,
      creditCurrency: eligibleTrial.currency,
      trialBookingId: eligibleTrial.id,
      trialReference: eligibleTrial.bookingReference,
      creditExpiresAt: expiresAt,
    };
  }

  return {
    canBookNewTrial,
    alreadyCompletedTrial,
    eligibleForCredit: false,
    creditAmountMinor: 0,
    creditCurrency: market.currency,
  };
}

export async function isSlotAvailableForBooking(
  slotStartUtc: Date,
  slotEndUtc: Date,
  excludeBookingId?: string
): Promise<boolean> {
  // Single-teacher guard: block 7:00–8:00 AM IST & 11:00–12:00 PM IST group batches
  if (isUtcRangeBlockedByGroupClassIst(slotStartUtc, slotEndUtc)) {
    return false;
  }

  const { rules, bookedRanges } = await getAvailabilityData();
  const bufferMin = rules[0]?.bufferMin ?? 15;
  const bufferMs = bufferMin * 60 * 1000;
  const dbReady = await isDatabaseAvailable();

  if (!dbReady) {
    const state = getPreviewTrialState();
    const now = Date.now();
    return !state.trialBookings.some((b) => {
      if (excludeBookingId && b.id === excludeBookingId) return false;
      const active =
        b.status === "CONFIRMED" ||
        b.status === "RESCHEDULED" ||
        (b.status === "PENDING" &&
          now - new Date(b.createdAt).getTime() < 15 * 60 * 1000);
      if (!active) return false;
      const s = new Date(b.slotStartUtc).getTime() - bufferMs;
      const e = new Date(b.slotEndUtc).getTime() + bufferMs;
      return slotStartUtc.getTime() < e && slotEndUtc.getTime() > s;
    });
  }

  return !bookedRanges.some(
    (b) =>
      slotStartUtc.getTime() < b.endUtc.getTime() + bufferMs &&
      slotEndUtc.getTime() > b.startUtc.getTime() - bufferMs
  );
}

export function generateTrialRef(): string {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `TRL-${datePart}-${rand}`;
}
