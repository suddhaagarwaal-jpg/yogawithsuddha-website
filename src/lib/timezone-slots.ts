/**
 * Reliable IST <-> UTC <-> Client IANA Timezone Scheduling Engine
 * IST (Asia/Kolkata) is fixed at UTC+05:30 with no daylight saving time.
 * Client timezone conversions use Intl.DateTimeFormat with the IANA zone,
 * ensuring accurate Daylight Saving Time (DST) handling for USA, UK & Australia.
 */

export interface AvailabilityRuleItem {
  id: string;
  weekday: number; // 0 = Sun ... 6 = Sat
  startTimeIst: string; // "HH:MM"
  endTimeIst: string; // "HH:MM"
  slotDurationMin: number;
  bufferMin: number;
  isEnabled: boolean;
}

export interface BlockedDateItem {
  id: string;
  dateStr: string; // "YYYY-MM-DD" in IST
  startTimeIst?: string | null;
  endTimeIst?: string | null;
  reason: string;
  isHoliday: boolean;
}

export interface CustomSlotItem {
  id: string;
  dateStr: string;
  startTimeIst: string;
  isActive: boolean;
}

export interface ComputedTimeSlot {
  slotStartUtc: string; // ISO string
  slotEndUtc: string; // ISO string
  slotDateIst: string; // YYYY-MM-DD
  slotTimeIst: string; // HH:MM
  istDisplay: string; // e.g. "07:00 AM – 08:00 AM IST"
  clientDateDisplay: string; // e.g. "Mon, Dec 7, 2026"
  clientTimeDisplay: string; // e.g. "8:30 PM – 9:30 PM EST"
  clientTimezone: string;
}

// Suddha confirmed 25 Dec 2026: Mon-Sat trial sessions 12:30-7:00 PM IST
// (Sunday unchanged at 12:30-5:00 PM). These are code defaults/fallback
// only; live AvailabilityRule rows in the database (editable in admin)
// override them when present, except rows still holding the old
// 12:30-5:00 PM default, which mergeAvailabilityRules upgrades (below).
export const DEFAULT_AVAILABILITY_RULES: AvailabilityRuleItem[] = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
].map((day, weekday) => ({
  id: `rule-${day}`,
  weekday,
  startTimeIst: "12:30",
  endTimeIst: weekday === 0 ? "17:00" : "19:00",
  slotDurationMin: 60,
  bufferMin: 15,
  isEnabled: true,
}));

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Merge stored rules over the defaults so every weekday always exists.
 * A partial database (e.g. only a Sunday row created by one admin edit)
 * must never hide Mon-Sat, and a corrupted range (start >= end, from an
 * accidental time-picker touch) falls back to the default times while
 * keeping the stored enabled/disabled choice. A stored Mon-Sat row still
 * holding the old 12:30-5:00 PM default is upgraded to the new 7:00 PM
 * end; any other stored times are a deliberate admin choice and are kept.
 */
export function mergeAvailabilityRules(
  stored: AvailabilityRuleItem[] | null | undefined
): AvailabilityRuleItem[] {
  const byWeekday = new Map((stored ?? []).map((r) => [r.weekday, r]));
  return DEFAULT_AVAILABILITY_RULES.map((def) => {
    const row = byWeekday.get(def.weekday);
    if (!row) return { ...def };
    const validRange =
      TIME_RE.test(row.startTimeIst) &&
      TIME_RE.test(row.endTimeIst) &&
      row.startTimeIst < row.endTimeIst;
    const isOldDefault =
      def.weekday !== 0 &&
      row.startTimeIst === "12:30" &&
      row.endTimeIst === "17:00";
    return {
      ...def,
      ...row,
      startTimeIst: validRange ? row.startTimeIst : def.startTimeIst,
      endTimeIst:
        validRange && !isOldDefault ? row.endTimeIst : def.endTimeIst,
    };
  });
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function formatMinutes(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function istDateTimeToUtcDate(dateStr: string, timeIst: string): Date {
  // IST is always +05:30
  return new Date(`${dateStr}T${timeIst}:00+05:30`);
}

export function getIstTodayStr(now = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function getIstWeekday(dateStr: string): number {
  const utcNoon = new Date(`${dateStr}T12:00:00+05:30`);
  return utcNoon.getUTCDay();
}

export function formatSlotInTimezone(
  startUtc: Date,
  endUtc: Date,
  timeZone: string
): { dateDisplay: string; timeDisplay: string } {
  const safeTz = validateIanaTimezone(timeZone);
  const dateDisplay = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(startUtc);

  const startStr = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(startUtc);

  const endStr = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  }).format(endUtc);

  return {
    dateDisplay,
    timeDisplay: `${startStr} – ${endStr}`,
  };
}

export function validateIanaTimezone(tz: string): string {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return tz;
  } catch {
    return "UTC";
  }
}

/**
 * Fixed daily Group Yoga windows (IST) during which Suddha is teaching live batches
 * and cannot take 1-to-1 trial sessions: 7:00–8:00 AM IST & 11:00–12:00 PM IST.
 */
export const FIXED_GROUP_CLASS_WINDOWS_IST = [
  { startMin: 7 * 60, endMin: 8 * 60, label: "7:00 AM – 8:00 AM IST" },
  { startMin: 11 * 60, endMin: 12 * 60, label: "11:00 AM – 12:00 PM IST" },
];

export function overlapsFixedGroupClassIst(
  startMinIst: number,
  endMinIst: number
): boolean {
  return FIXED_GROUP_CLASS_WINDOWS_IST.some(
    (w) => startMinIst < w.endMin && endMinIst > w.startMin
  );
}

export function isUtcRangeBlockedByGroupClassIst(
  startUtc: Date,
  endUtc: Date
): boolean {
  // Convert UTC instant to IST (UTC+05:30)
  const istOffsetMs = 330 * 60 * 1000;
  const sIst = new Date(startUtc.getTime() + istOffsetMs);
  const eIst = new Date(endUtc.getTime() + istOffsetMs);
  const sMin = sIst.getUTCHours() * 60 + sIst.getUTCMinutes();
  const eMin =
    eIst.getUTCHours() * 60 +
    eIst.getUTCMinutes() +
    (eIst.getUTCDate() !== sIst.getUTCDate() ? 24 * 60 : 0);
  return overlapsFixedGroupClassIst(sMin, eMin);
}

/**
 * Generates available 60-minute trial slots for a given IST date range,
 * respecting weekday rules, buffers, fixed 7–8 AM & 11–12 PM group batches,
 * blocked dates/hours, custom slots, minimum lead time (2 hours), and
 * single-teacher double-booking locks across all countries.
 */
export function computeAvailableSlotsForDate(params: {
  dateStr: string;
  clientTimezone: string;
  rules: AvailabilityRuleItem[];
  blockedDates: BlockedDateItem[];
  customSlots: CustomSlotItem[];
  bookedUtcRanges: Array<{ startUtc: Date; endUtc: Date }>;
  now?: Date;
}): ComputedTimeSlot[] {
  const now = params.now ?? new Date();
  const minBookingTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2h notice
  const weekday = getIstWeekday(params.dateStr);
  const rule = params.rules.find((r) => r.weekday === weekday);

  // Full-day block check
  const dayBlocks = params.blockedDates.filter((b) => b.dateStr === params.dateStr);
  if (dayBlocks.some((b) => !b.startTimeIst || !b.endTimeIst)) {
    return [];
  }

  const candidateTimes = new Set<string>();
  const duration = rule?.slotDurationMin ?? 60;
  const buffer = rule?.bufferMin ?? 15;

  if (rule && rule.isEnabled) {
    const startMin = parseMinutes(rule.startTimeIst);
    const endMin = parseMinutes(rule.endTimeIst);
    // Step carefully in 15-min increments around group class blocks so valid slots like 08:15, 09:30, 12:15 are cleanly generated
    let cursor = startMin;
    while (cursor + duration <= endMin) {
      const slotEnd = cursor + duration;
      const hitGroup = FIXED_GROUP_CLASS_WINDOWS_IST.find(
        (w) => cursor < w.endMin && slotEnd > w.startMin
      );
      if (hitGroup) {
        cursor = hitGroup.endMin + buffer;
        continue;
      }
      candidateTimes.add(formatMinutes(cursor));
      cursor = slotEnd + buffer;
    }
  }

  for (const cs of params.customSlots) {
    if (cs.dateStr === params.dateStr && cs.isActive) {
      candidateTimes.add(cs.startTimeIst);
    }
  }

  const sortedTimes = Array.from(candidateTimes).sort();
  const available: ComputedTimeSlot[] = [];

  for (const timeIst of sortedTimes) {
    const startMin = parseMinutes(timeIst);
    const endMin = startMin + duration;

    // Never allow trial slots during 7–8 AM IST or 11–12 PM IST
    if (overlapsFixedGroupClassIst(startMin, endMin)) continue;

    // Check partial blocked windows on this date
    const hitsBlockedWindow = dayBlocks.some((b) => {
      if (!b.startTimeIst || !b.endTimeIst) return true;
      const bStart = parseMinutes(b.startTimeIst);
      const bEnd = parseMinutes(b.endTimeIst);
      return startMin < bEnd && endMin > bStart;
    });
    if (hitsBlockedWindow) continue;

    const slotStartUtc = istDateTimeToUtcDate(params.dateStr, timeIst);
    const slotEndUtc = new Date(slotStartUtc.getTime() + duration * 60 * 1000);

    if (slotStartUtc <= minBookingTime) continue;

    // Double-booking & buffer collision check
    const bufferMs = buffer * 60 * 1000;
    const conflicts = params.bookedUtcRanges.some((booked) => {
      const existingStart = booked.startUtc.getTime() - bufferMs;
      const existingEnd = booked.endUtc.getTime() + bufferMs;
      return (
        slotStartUtc.getTime() < existingEnd &&
        slotEndUtc.getTime() > existingStart
      );
    });
    if (conflicts) continue;

    const istFormatted = formatSlotInTimezone(
      slotStartUtc,
      slotEndUtc,
      "Asia/Kolkata"
    );
    const clientFormatted = formatSlotInTimezone(
      slotStartUtc,
      slotEndUtc,
      params.clientTimezone
    );

    const istTimeClean = istFormatted.timeDisplay.replace(/GMT\+5:30|IST/g, "IST");
    available.push({
      slotStartUtc: slotStartUtc.toISOString(),
      slotEndUtc: slotEndUtc.toISOString(),
      slotDateIst: params.dateStr,
      slotTimeIst: timeIst,
      istDisplay: `${istFormatted.dateDisplay}, ${istTimeClean}`,
      clientDateDisplay: clientFormatted.dateDisplay,
      clientTimeDisplay: clientFormatted.timeDisplay,
      clientTimezone: validateIanaTimezone(params.clientTimezone),
    });
  }

  return available;
}
