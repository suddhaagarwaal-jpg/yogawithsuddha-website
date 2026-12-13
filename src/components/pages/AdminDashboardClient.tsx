"use client";

import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  DollarSign,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type {
  CredentialCategoryKey,
  CredentialItem,
  TestimonialItem,
} from "@/data/site-content";
import type { ClassRegistrationRecord, DiscoveryCallRecord, EnquiryRecord } from "@/lib/platform-store";
import {
  formatFixedPrice,
  type IndiaGroupBatchConfig,
  type PricingCatalogConfig,
} from "@/lib/pricing-config";
import {
  type AvailabilityRuleItem,
  type BlockedDateItem,
  type CustomSlotItem,
  formatSlotInTimezone,
} from "@/lib/timezone-slots";
import type { TrialBookingRecord } from "@/lib/trial-booking-service";

interface SnapshotData {
  databaseConnected: boolean;
  role: "SUPER_ADMIN" | "STAFF";
  catalog: PricingCatalogConfig;
  availability: {
    rules: AvailabilityRuleItem[];
    blockedDates: BlockedDateItem[];
    customSlots: CustomSlotItem[];
  };
  trialBookings: TrialBookingRecord[];
  bookings: Array<{
    id: string;
    bookingReference: string;
    customerName: string;
    email: string;
    country: string;
    programName: string;
    currency: string;
    amountMinor: number;
    status: string;
    createdAt: string;
  }>;
  credentials: CredentialItem[];
  testimonials: TestimonialItem[];
  discoveryCalls: DiscoveryCallRecord[];
  enquiries: EnquiryRecord[];
  classRegistrations: ClassRegistrationRecord[];
}

type AdminTab =
  | "bookings"
  | "calendar"
  | "pricing"
  | "india"
  | "credentials"
  | "testimonials";

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function AdminDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [authConfigured, setAuthConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<SnapshotData | null>(null);
  const [tab, setTab] = useState<AdminTab>("bookings");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Editable Pricing Catalog state
  const [catalogDraft, setCatalogDraft] = useState<PricingCatalogConfig | null>(
    null
  );

  // Calendar Management inputs
  const [blockDateStr, setBlockDateStr] = useState("");
  const [blockStartIst, setBlockStartIst] = useState("");
  const [blockEndIst, setBlockEndIst] = useState("");
  const [blockReason, setBlockReason] = useState("Personal unavailable / Holiday");
  const [blockHoliday, setBlockHoliday] = useState(true);
  const [customSlotDate, setCustomSlotDate] = useState("");
  const [customSlotTime, setCustomSlotTime] = useState("15:30");

  // Trial management drafts (keyed by booking id)
  const [meetingLinkDrafts, setMeetingLinkDrafts] = useState<
    Record<string, string>
  >({});
  const [rescheduleDrafts, setRescheduleDrafts] = useState<
    Record<string, { dateIst: string; timeIst: string }>
  >({});

  // Credentials & Testimonials forms
  const [credTitle, setCredTitle] = useState("");
  const [credCategory, setCredCategory] =
    useState<CredentialCategoryKey>("YOGA_WELLNESS");
  const [credIssuer, setCredIssuer] = useState("");
  const [credDate, setCredDate] = useState("");
  const [credDesc, setCredDesc] = useState("");
  const [testName, setTestName] = useState("");
  const [testLoc, setTestLoc] = useState("");
  const [testProgram, setTestProgram] = useState("");
  const [testQuote, setTestQuote] = useState("");

  const loadSnapshot = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard");
    if (!res.ok) return;
    const data = (await res.json()) as SnapshotData;
    setSnapshot(data);
    setCatalogDraft(structuredClone(data.catalog));
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setAuthConfigured(d.configured !== false);
        setAuthChecked(true);
        if (d.authenticated) loadSnapshot();
      })
      .catch(() => setAuthChecked(true));
  }, [loadSnapshot]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAuthError(data.error || "Incorrect password.");
      return;
    }
    setAuthenticated(true);
    setPassword("");
    loadSnapshot();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setSnapshot(null);
  };

  const runAction = async (payload: object, feedback: string) => {
    setStatusMessage(null);
    const res = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json();
    if (res.ok) {
      setStatusMessage(feedback);
      await loadSnapshot();
    } else {
      setStatusMessage(out.error || "Action failed.");
    }
  };

  if (!authChecked) {
    return (
      <div className="py-24 text-center text-sm text-[#4A5750]">
        Checking admin session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="bg-[#F8F6F0] py-20 px-4">
        <div className="mx-auto max-w-md rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-8 shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#82927A]/12 text-[#263B32]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-semibold text-[#1D2722]">
            Yoga with Suddha Admin
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#4A5750]">
            Role-based dashboard for managing international pricing, trial
            availability calendar, bookings, credentials and content.
          </p>
          {!authConfigured && (
            <p className="mt-3 rounded-xl border border-[#B69B65]/35 bg-[#EDE8DD] p-3 text-xs text-[#263B32]">
              Admin login is waiting for server configuration. Set{" "}
              <code>ADMIN_PASSWORD</code> in your environment variables before
              signing in.
            </p>
          )}
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authError && (
              <p className="text-xs font-medium text-red-700">{authError}</p>
            )}
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
              className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-3 text-sm"
            />
            <button
              type="submit"
              disabled={!authConfigured}
              className="w-full rounded-full bg-[#263B32] py-3 text-sm font-semibold text-[#F8F6F0] transition-colors hover:bg-[#1A2A23] disabled:opacity-50"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F6F0] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#82927A]/18 pb-6">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#1D2722]">
              Admin Dashboard{" "}
              <span className="ml-2 rounded-full bg-[#EDE8DD] px-3 py-1 font-sans text-xs font-semibold text-[#263B32]">
                Role: {snapshot?.role ?? "SUPER_ADMIN"}
              </span>
            </h1>
            <p className="mt-1 flex items-center gap-2 text-xs text-[#4A5750]">
              <Database className="h-3.5 w-3.5 text-[#5B6D56]" />
              <span>
                {snapshot?.databaseConnected
                  ? "Connected to MySQL via Prisma"
                  : "Preview Store Active (connect MySQL DATABASE_URL in .env for persistent storage)"}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadSnapshot}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#82927A]/30 px-4 py-2 text-xs font-semibold text-[#263B32]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1B2B24] px-4 py-2 text-xs font-semibold text-[#F8F6F0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#82927A]/30 bg-[#EDE8DD] px-4 py-3 text-sm font-medium text-[#263B32]">
            <CheckCircle2 className="h-4 w-4" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "bookings", label: "Bookings, Trials & Leads", icon: Calendar },
            { id: "calendar", label: "Availability Calendar", icon: Clock },
            { id: "pricing", label: "Prices & Policies", icon: DollarSign },
            { id: "india", label: "Group Yoga & Attendance", icon: Users },
            { id: "credentials", label: "Credentials", icon: Award },
            { id: "testimonials", label: "Testimonials", icon: MessageSquare },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "bg-[#263B32] text-[#F8F6F0]"
                    : "border border-[#82927A]/25 bg-[#FFFEFA] text-[#263B32] hover:bg-[#EDE8DD]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: BOOKINGS, TRIALS & LEADS */}
        {tab === "bookings" && snapshot && (
          <div className="space-y-8">
            {/* 60-Min Trial Bookings */}
            <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                60-Minute Paid Trial Bookings ({snapshot.trialBookings.length})
              </h2>
              {snapshot.trialBookings.length === 0 ? (
                <p className="mt-3 text-xs text-[#4A5750]">
                  No trial appointments booked yet.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {snapshot.trialBookings.map((tb) => {
                    const clientFmt = formatSlotInTimezone(
                      new Date(tb.slotStartUtc),
                      new Date(tb.slotEndUtc),
                      tb.clientTimezone
                    );
                    const istFmt = formatSlotInTimezone(
                      new Date(tb.slotStartUtc),
                      new Date(tb.slotEndUtc),
                      "Asia/Kolkata"
                    );
                    const linkVal =
                      meetingLinkDrafts[tb.id] ?? tb.meetingLink ?? "";
                    const resch = rescheduleDrafts[tb.id] ?? {
                      dateIst: tb.slotDateIst,
                      timeIst: tb.slotTimeIst,
                    };

                    return (
                      <div
                        key={tb.id}
                        className="rounded-2xl border border-[#82927A]/15 bg-[#F8F6F0] p-4 text-xs space-y-2"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <span className="font-semibold text-[#1D2722] text-sm">
                            {tb.fullName} ({tb.bookingReference})
                          </span>
                          <span className="rounded-full bg-[#EDE8DD] px-3 py-0.5 font-semibold text-[#263B32]">
                            {tb.status} • {tb.currency}{" "}
                            {(tb.amountMinor / 100).toFixed(0)}
                          </span>
                        </div>
                        <p className="text-[#4A5750]">
                          {tb.email} • {tb.whatsappCode} {tb.whatsappNumber} •{" "}
                          {tb.country}
                        </p>
                        <p>
                          <strong>Client Time ({tb.clientTimezone}):</strong>{" "}
                          {clientFmt.dateDisplay}, {clientFmt.timeDisplay}
                        </p>
                        <p>
                          <strong>IST Time:</strong> {istFmt.dateDisplay},{" "}
                          {istFmt.timeDisplay}
                        </p>
                        <p>
                          <strong>Goal:</strong> {tb.goal}{" "}
                          {tb.creditAppliedBookingId && (
                            <span className="ml-2 font-semibold text-[#263B32]">
                              • Credit Applied to {tb.creditAppliedBookingId}
                            </span>
                          )}
                        </p>

                        {/* Meeting Link & Actions */}
                        <div className="grid grid-cols-1 gap-2 pt-2 md:grid-cols-3">
                          <div className="flex gap-1.5">
                            <input
                              placeholder="Meeting link (Zoom / Meet)"
                              value={linkVal}
                              onChange={(e) =>
                                setMeetingLinkDrafts((p) => ({
                                  ...p,
                                  [tb.id]: e.target.value,
                                }))
                              }
                              className="flex-1 rounded-lg border border-[#82927A]/25 bg-white px-2.5 py-1.5"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  {
                                    action: "manage_trial_booking",
                                    id: tb.id,
                                    meetingLink: linkVal,
                                  },
                                  "Saved meeting link."
                                )
                              }
                              className="rounded-lg bg-[#263B32] px-3 py-1.5 font-semibold text-white"
                            >
                              Save Link
                            </button>
                          </div>

                          <div className="flex gap-1.5">
                            <input
                              type="date"
                              value={resch.dateIst}
                              onChange={(e) =>
                                setRescheduleDrafts((p) => ({
                                  ...p,
                                  [tb.id]: { ...resch, dateIst: e.target.value },
                                }))
                              }
                              className="rounded-lg border border-[#82927A]/25 bg-white px-2 py-1"
                            />
                            <input
                              type="time"
                              value={resch.timeIst}
                              onChange={(e) =>
                                setRescheduleDrafts((p) => ({
                                  ...p,
                                  [tb.id]: { ...resch, timeIst: e.target.value },
                                }))
                              }
                              className="rounded-lg border border-[#82927A]/25 bg-white px-2 py-1"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  {
                                    action: "manage_trial_booking",
                                    id: tb.id,
                                    rescheduleDateIst: resch.dateIst,
                                    rescheduleTimeIst: resch.timeIst,
                                  },
                                  `Rescheduled ${tb.bookingReference}`
                                )
                              }
                              className="rounded-lg border border-[#82927A] px-2.5 py-1 font-semibold text-[#263B32]"
                            >
                              Reschedule
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-1.5 justify-end">
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  {
                                    action: "manage_trial_booking",
                                    id: tb.id,
                                    adminOverrideRepeat: !tb.adminOverrideRepeat,
                                  },
                                  "Updated repeat-trial approval."
                                )
                              }
                              className="rounded-lg border border-[#82927A]/35 px-2.5 py-1 font-semibold text-[#263B32]"
                            >
                              {tb.adminOverrideRepeat
                                ? "Repeat Trial Approved"
                                : "Allow Repeat Trial"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                runAction(
                                  {
                                    action: "manage_trial_booking",
                                    id: tb.id,
                                    status: "CANCELLED",
                                  },
                                  `Cancelled ${tb.bookingReference}`
                                )
                              }
                              className="rounded-lg border border-red-300 px-2.5 py-1 font-semibold text-red-700"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 20-Hour Private Coaching Bookings + Enquiries */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6">
                <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                  20-Hour Programme Enrolments ({snapshot.bookings.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {snapshot.bookings.length === 0 ? (
                    <p className="text-xs text-[#4A5750]">No enrolments yet.</p>
                  ) : (
                    snapshot.bookings.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-2xl border border-[#82927A]/12 bg-[#F8F6F0] p-4 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-semibold text-[#263B32]">
                          <span>
                            {b.customerName} ({b.bookingReference})
                          </span>
                          <span>
                            {b.status} • {b.currency}{" "}
                            {(b.amountMinor / 100).toFixed(0)}
                          </span>
                        </div>
                        <p className="text-[#4A5750]">
                          {b.email} • {b.country} • {b.programName}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6">
                <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                  Training &amp; General Enquiries ({snapshot.enquiries.length})
                </h2>
                <div className="mt-4 space-y-3">
                  {snapshot.enquiries.length === 0 ? (
                    <p className="text-xs text-[#4A5750]">No enquiries yet.</p>
                  ) : (
                    snapshot.enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-2xl border border-[#82927A]/12 bg-[#F8F6F0] p-4 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-semibold text-[#263B32]">
                          <span>
                            {enq.fullName} ({enq.enquiryType})
                          </span>
                          <span>{enq.status}</span>
                        </div>
                        <p>{enq.email}</p>
                        <p className="text-[#4A5750]">{enq.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AVAILABILITY CALENDAR */}
        {tab === "calendar" && snapshot && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Weekly Schedule */}
            <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 lg:col-span-7 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                Weekly Trial Availability (IST)
              </h2>
              <p className="text-xs text-[#4A5750]">
                Set available weekdays, start/end IST hours, 60-minute session
                duration and buffer between appointments.
              </p>
              <div className="space-y-3">
                {snapshot.availability.rules.map((rule) => (
                  <div
                    key={rule.weekday}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#82927A]/15 bg-[#F8F6F0] p-3 text-xs"
                  >
                    <label className="flex items-center gap-2 font-semibold w-28">
                      <input
                        type="checkbox"
                        checked={rule.isEnabled}
                        onChange={(e) =>
                          runAction(
                            {
                              action: "save_availability_rule",
                              ...rule,
                              isEnabled: e.target.checked,
                            },
                            `Updated ${WEEKDAY_NAMES[rule.weekday]} availability`
                          )
                        }
                        className="accent-[#82927A]"
                      />
                      <span>{WEEKDAY_NAMES[rule.weekday]}</span>
                    </label>
                    <input
                      type="time"
                      defaultValue={rule.startTimeIst}
                      onBlur={(e) =>
                        runAction(
                          {
                            action: "save_availability_rule",
                            ...rule,
                            startTimeIst: e.target.value,
                          },
                          `Updated ${WEEKDAY_NAMES[rule.weekday]} start time`
                        )
                      }
                      className="rounded-lg border border-[#82927A]/25 bg-white px-2 py-1"
                    />
                    <span>to</span>
                    <input
                      type="time"
                      defaultValue={rule.endTimeIst}
                      onBlur={(e) =>
                        runAction(
                          {
                            action: "save_availability_rule",
                            ...rule,
                            endTimeIst: e.target.value,
                          },
                          `Updated ${WEEKDAY_NAMES[rule.weekday]} end time`
                        )
                      }
                      className="rounded-lg border border-[#82927A]/25 bg-white px-2 py-1"
                    />
                    <span className="text-[#4A5750]">
                      {rule.slotDurationMin}m + {rule.bufferMin}m buf
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Blocked Dates / Holidays + Custom Slots */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-3">
                <h3 className="font-display text-2xl font-semibold text-[#1D2722]">
                  Block Dates, Holidays &amp; Hours
                </h3>
                <input
                  type="date"
                  value={blockDateStr}
                  onChange={(e) => setBlockDateStr(e.target.value)}
                  className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="time"
                    value={blockStartIst}
                    onChange={(e) => setBlockStartIst(e.target.value)}
                    placeholder="Start IST (optional)"
                    className="rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-xs"
                  />
                  <input
                    type="time"
                    value={blockEndIst}
                    onChange={(e) => setBlockEndIst(e.target.value)}
                    placeholder="End IST (optional)"
                    className="rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-xs"
                  />
                </div>
                <input
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="Holiday / Personal block reason"
                  className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={blockHoliday}
                    onChange={(e) => setBlockHoliday(e.target.checked)}
                    className="accent-[#82927A]"
                  />
                  <span>Mark as Holiday</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (!blockDateStr) return;
                    runAction(
                      {
                        action: "add_blocked_date",
                        dateStr: blockDateStr,
                        startTimeIst: blockStartIst || null,
                        endTimeIst: blockEndIst || null,
                        reason: blockReason,
                        isHoliday: blockHoliday,
                      },
                      `Blocked ${blockDateStr}`
                    );
                  }}
                  className="rounded-full bg-[#263B32] px-5 py-2 text-xs font-semibold text-[#F8F6F0]"
                >
                  Block Date / Hours
                </button>

                <div className="space-y-2 pt-2">
                  {snapshot.availability.blockedDates.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between rounded-xl bg-[#F8F6F0] px-3 py-2 text-xs"
                    >
                      <span>
                        {b.dateStr}{" "}
                        {b.startTimeIst
                          ? `(${b.startTimeIst}–${b.endTimeIst})`
                          : "(Full Day)"}{" "}
                        • {b.reason}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            { action: "remove_blocked_date", id: b.id },
                            "Removed block"
                          )
                        }
                        className="text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-3">
                <h3 className="font-display text-2xl font-semibold text-[#1D2722]">
                  Add Custom One-Off Slot (IST)
                </h3>
                <div className="flex gap-2">
                  <input
                    type="date"
                    value={customSlotDate}
                    onChange={(e) => setCustomSlotDate(e.target.value)}
                    className="flex-1 rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-xs"
                  />
                  <input
                    type="time"
                    value={customSlotTime}
                    onChange={(e) => setCustomSlotTime(e.target.value)}
                    className="rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customSlotDate) return;
                      runAction(
                        {
                          action: "add_custom_slot",
                          dateStr: customSlotDate,
                          startTimeIst: customSlotTime,
                        },
                        `Added custom slot ${customSlotDate} ${customSlotTime} IST`
                      );
                    }}
                    className="rounded-xl bg-[#263B32] px-4 py-2 text-xs font-semibold text-[#F8F6F0]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRICING & POLICIES */}
        {tab === "pricing" && catalogDraft && (
          <div className="space-y-6 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-7">
            <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
              International &amp; Trial Pricing Controls
            </h2>

            {/* 20-Hour Programme Settings */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 border-b border-[#82927A]/12 pb-6">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Weeks Duration
                </label>
                <input
                  type="number"
                  value={catalogDraft.privateCoaching.weeksDuration}
                  onChange={(e) =>
                    setCatalogDraft({
                      ...catalogDraft,
                      privateCoaching: {
                        ...catalogDraft.privateCoaching,
                        weeksDuration: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Sessions / Week
                </label>
                <input
                  type="number"
                  value={catalogDraft.privateCoaching.sessionsPerWeek}
                  onChange={(e) =>
                    setCatalogDraft({
                      ...catalogDraft,
                      privateCoaching: {
                        ...catalogDraft.privateCoaching,
                        sessionsPerWeek: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Total Sessions
                </label>
                <input
                  type="number"
                  value={catalogDraft.privateCoaching.totalSessions}
                  onChange={(e) =>
                    setCatalogDraft({
                      ...catalogDraft,
                      privateCoaching: {
                        ...catalogDraft.privateCoaching,
                        totalSessions: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Minutes / Session
                </label>
                <input
                  type="number"
                  value={catalogDraft.privateCoaching.sessionDurationMin}
                  onChange={(e) =>
                    setCatalogDraft({
                      ...catalogDraft,
                      privateCoaching: {
                        ...catalogDraft.privateCoaching,
                        sessionDurationMin: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
                />
              </div>
            </div>

            {/* Country Prices: 20-Hr, Trial, Intl Group */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-[#5B6D56]">
                  20-Hour Coaching Prices (Major Units)
                </p>
                {(["USA", "UK", "AUSTRALIA", "UAE", "INDIA"] as const).map(
                  (code) => (
                    <div key={code} className="flex items-center justify-between gap-2 text-xs">
                      <span>{code}</span>
                      <input
                        type="number"
                        value={
                          catalogDraft.privateCoaching.pricesMinor[code] / 100
                        }
                        onChange={(e) =>
                          setCatalogDraft({
                            ...catalogDraft,
                            privateCoaching: {
                              ...catalogDraft.privateCoaching,
                              pricesMinor: {
                                ...catalogDraft.privateCoaching.pricesMinor,
                                [code]: Math.round(Number(e.target.value) * 100),
                              },
                            },
                          })
                        }
                        className="w-28 rounded-lg border border-[#82927A]/25 bg-[#F8F6F0] px-2.5 py-1.5"
                      />
                    </div>
                  )
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-[#5B6D56]">
                  60-Min Trial Prices &amp; Credit Policy
                </p>
                {(["USA", "UK", "AUSTRALIA", "UAE", "INDIA"] as const).map(
                  (code) => (
                    <div key={code} className="flex items-center justify-between gap-2 text-xs">
                      <span>{code}</span>
                      <input
                        type="number"
                        value={
                          catalogDraft.trialSession.pricesMinor[code] / 100
                        }
                        onChange={(e) =>
                          setCatalogDraft({
                            ...catalogDraft,
                            trialSession: {
                              ...catalogDraft.trialSession,
                              pricesMinor: {
                                ...catalogDraft.trialSession.pricesMinor,
                                [code]: Math.round(Number(e.target.value) * 100),
                              },
                            },
                          })
                        }
                        className="w-28 rounded-lg border border-[#82927A]/25 bg-[#F8F6F0] px-2.5 py-1.5"
                      />
                    </div>
                  )
                )}
                <label className="flex items-center gap-2 text-xs pt-2">
                  <input
                    type="checkbox"
                    checked={catalogDraft.trialSession.creditPolicyEnabled}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        trialSession: {
                          ...catalogDraft.trialSession,
                          creditPolicyEnabled: e.target.checked,
                        },
                      })
                    }
                    className="accent-[#82927A]"
                  />
                  <span>Enable 7-Day Trial Fee Credit</span>
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={catalogDraft.trialSession.oneTrialPerNewClient}
                    onChange={(e) =>
                      setCatalogDraft({
                        ...catalogDraft,
                        trialSession: {
                          ...catalogDraft.trialSession,
                          oneTrialPerNewClient: e.target.checked,
                        },
                      })
                    }
                    className="accent-[#82927A]"
                  />
                  <span>Limit 1 Trial Per New Client</span>
                </label>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-[#5B6D56]">
                  International Group (1M / 3M)
                </p>
                {(["USA", "UK", "AUSTRALIA", "UAE"] as const).map((code) => (
                  <div key={code} className="flex items-center justify-between gap-1 text-xs">
                    <span>{code}</span>
                    <div className="flex gap-1">
                      <input
                        type="number"
                        value={
                          catalogDraft.internationalGroup.oneMonthPricesMinor[
                            code
                          ] / 100
                        }
                        onChange={(e) =>
                          setCatalogDraft({
                            ...catalogDraft,
                            internationalGroup: {
                              ...catalogDraft.internationalGroup,
                              oneMonthPricesMinor: {
                                ...catalogDraft.internationalGroup
                                  .oneMonthPricesMinor,
                                [code]: Math.round(Number(e.target.value) * 100),
                              },
                            },
                          })
                        }
                        className="w-16 rounded-lg border border-[#82927A]/25 bg-[#F8F6F0] px-2 py-1"
                      />
                      <input
                        type="number"
                        value={
                          catalogDraft.internationalGroup.threeMonthPricesMinor[
                            code
                          ] / 100
                        }
                        onChange={(e) =>
                          setCatalogDraft({
                            ...catalogDraft,
                            internationalGroup: {
                              ...catalogDraft.internationalGroup,
                              threeMonthPricesMinor: {
                                ...catalogDraft.internationalGroup
                                  .threeMonthPricesMinor,
                                [code]: Math.round(Number(e.target.value) * 100),
                              },
                            },
                          })
                        }
                        className="w-16 rounded-lg border border-[#82927A]/25 bg-[#F8F6F0] px-2 py-1"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                runAction(
                  {
                    action: "update_pricing_catalog",
                    privateCoaching: {
                      weeksDuration: catalogDraft.privateCoaching.weeksDuration,
                      sessionsPerWeek:
                        catalogDraft.privateCoaching.sessionsPerWeek,
                      totalSessions: catalogDraft.privateCoaching.totalSessions,
                      sessionDurationMin:
                        catalogDraft.privateCoaching.sessionDurationMin,
                      pricesMinor: catalogDraft.privateCoaching.pricesMinor,
                    },
                    trialSession: {
                      durationMin: catalogDraft.trialSession.durationMin,
                      creditPolicyEnabled:
                        catalogDraft.trialSession.creditPolicyEnabled,
                      creditWindowDays:
                        catalogDraft.trialSession.creditWindowDays,
                      oneTrialPerNewClient:
                        catalogDraft.trialSession.oneTrialPerNewClient,
                      pricesMinor: catalogDraft.trialSession.pricesMinor,
                    },
                    internationalGroup: {
                      oneMonthPricesMinor:
                        catalogDraft.internationalGroup.oneMonthPricesMinor,
                      threeMonthPricesMinor:
                        catalogDraft.internationalGroup.threeMonthPricesMinor,
                    },
                    indiaGroupBatches: catalogDraft.indiaGroupBatches,
                  },
                  "Saved updated pricing & policies."
                )
              }
              className="rounded-full bg-[#263B32] px-7 py-3 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
            >
              Save All Pricing &amp; Policy Changes
            </button>
          </div>
        )}

        {/* TAB 4: GROUP YOGA & ATTENDANCE */}
        {tab === "india" && snapshot && catalogDraft && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                India Batch Availability &amp; Fees
              </h2>
              {catalogDraft.indiaGroupBatches.map(
                (batch: IndiaGroupBatchConfig, idx: number) => (
                  <div
                    key={batch.id}
                    className="rounded-2xl border border-[#82927A]/15 bg-[#F8F6F0] p-4 text-xs space-y-2"
                  >
                    <div className="flex justify-between font-semibold text-[#263B32]">
                      <span>
                        {batch.timeIst} ({batch.genderRestriction})
                      </span>
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={batch.isActive}
                          onChange={(e) => {
                            const next = [...catalogDraft.indiaGroupBatches];
                            next[idx] = { ...batch, isActive: e.target.checked };
                            setCatalogDraft({
                              ...catalogDraft,
                              indiaGroupBatches: next,
                            });
                          }}
                        />
                        <span>Active</span>
                      </label>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <span>Offline 1M (₹)</span>
                        <input
                          type="number"
                          value={batch.offlineOneMonthInrMinor / 100}
                          onChange={(e) => {
                            const next = [...catalogDraft.indiaGroupBatches];
                            next[idx] = {
                              ...batch,
                              offlineOneMonthInrMinor: Math.round(
                                Number(e.target.value) * 100
                              ),
                            };
                            setCatalogDraft({
                              ...catalogDraft,
                              indiaGroupBatches: next,
                            });
                          }}
                          className="mt-1 w-full rounded border px-2 py-1 bg-white"
                        />
                      </div>
                      <div>
                        <span>Offline 3M (₹)</span>
                        <input
                          type="number"
                          value={batch.offlineThreeMonthsInrMinor / 100}
                          onChange={(e) => {
                            const next = [...catalogDraft.indiaGroupBatches];
                            next[idx] = {
                              ...batch,
                              offlineThreeMonthsInrMinor: Math.round(
                                Number(e.target.value) * 100
                              ),
                            };
                            setCatalogDraft({
                              ...catalogDraft,
                              indiaGroupBatches: next,
                            });
                          }}
                          className="mt-1 w-full rounded border px-2 py-1 bg-white"
                        />
                      </div>
                      <div>
                        <span>Online 3M (₹)</span>
                        <input
                          type="number"
                          value={batch.onlineThreeMonthsInrMinor / 100}
                          onChange={(e) => {
                            const next = [...catalogDraft.indiaGroupBatches];
                            next[idx] = {
                              ...batch,
                              onlineThreeMonthsInrMinor: Math.round(
                                Number(e.target.value) * 100
                              ),
                            };
                            setCatalogDraft({
                              ...catalogDraft,
                              indiaGroupBatches: next,
                            });
                          }}
                          className="mt-1 w-full rounded border px-2 py-1 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )
              )}
              <button
                type="button"
                onClick={() =>
                  runAction(
                    {
                      action: "update_pricing_catalog",
                      privateCoaching: {
                        weeksDuration:
                          catalogDraft.privateCoaching.weeksDuration,
                        sessionsPerWeek:
                          catalogDraft.privateCoaching.sessionsPerWeek,
                        totalSessions:
                          catalogDraft.privateCoaching.totalSessions,
                        sessionDurationMin:
                          catalogDraft.privateCoaching.sessionDurationMin,
                        pricesMinor: catalogDraft.privateCoaching.pricesMinor,
                      },
                      trialSession: {
                        durationMin: catalogDraft.trialSession.durationMin,
                        creditPolicyEnabled:
                          catalogDraft.trialSession.creditPolicyEnabled,
                        creditWindowDays:
                          catalogDraft.trialSession.creditWindowDays,
                        oneTrialPerNewClient:
                          catalogDraft.trialSession.oneTrialPerNewClient,
                        pricesMinor: catalogDraft.trialSession.pricesMinor,
                      },
                      internationalGroup: {
                        oneMonthPricesMinor:
                          catalogDraft.internationalGroup.oneMonthPricesMinor,
                        threeMonthPricesMinor:
                          catalogDraft.internationalGroup.threeMonthPricesMinor,
                      },
                      indiaGroupBatches: catalogDraft.indiaGroupBatches,
                    },
                    "Saved India group batch availability & pricing."
                  )
                }
                className="rounded-full bg-[#263B32] px-6 py-2.5 text-xs font-semibold text-[#F8F6F0]"
              >
                Save India Batch Updates
              </button>
            </div>

            <div className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                Group Yoga Memberships ({snapshot.classRegistrations.length})
              </h2>
              {snapshot.classRegistrations.length === 0 ? (
                <p className="text-xs text-[#4A5750]">
                  No group yoga memberships recorded yet.
                </p>
              ) : (
                snapshot.classRegistrations.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[#82927A]/15 bg-[#F8F6F0] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1D2722]">
                        {reg.fullName} ({reg.registrationRef})
                      </p>
                      <p className="text-[#4A5750]">
                        {reg.batchTitle || reg.planName} •{" "}
                        {formatFixedPrice(reg.amountInrMinor, "INR")} •{" "}
                        {reg.paymentStatus}
                      </p>
                      <p className="font-semibold text-[#263B32]">
                        Attended: {reg.attendanceCount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          {
                            action: "increment_attendance",
                            registrationId: reg.id,
                          },
                          `Marked attendance for ${reg.fullName}`
                        )
                      }
                      className="rounded-full bg-[#263B32] px-3 py-1.5 font-semibold text-[#F8F6F0]"
                    >
                      +1 Attendance
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: CREDENTIALS */}
        {tab === "credentials" && snapshot && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                Add Certificate
              </h2>
              <input
                placeholder="Certificate Title"
                value={credTitle}
                onChange={(e) => setCredTitle(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <select
                value={credCategory}
                onChange={(e) =>
                  setCredCategory(e.target.value as CredentialCategoryKey)
                }
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              >
                <option value="YOGA_WELLNESS">Yoga &amp; Wellness Education</option>
                <option value="LEADERSHIP_TRAINING">
                  Leadership &amp; Professional Training
                </option>
                <option value="COACHING_MINDSET">
                  Coaching, Mindset &amp; Personal Development
                </option>
                <option value="MEDITATION_PRACTICE">
                  Meditation &amp; Personal Practice
                </option>
              </select>
              <input
                placeholder="Issuing Organisation"
                value={credIssuer}
                onChange={(e) => setCredIssuer(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <input
                placeholder="Completion Date"
                value={credDate}
                onChange={(e) => setCredDate(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Factual description"
                value={credDesc}
                onChange={(e) => setCredDesc(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!credTitle.trim() || !credIssuer.trim()) return;
                  runAction(
                    {
                      action: "upsert_credential",
                      title: credTitle.trim(),
                      category: credCategory,
                      issuer: credIssuer.trim(),
                      dateLabel: credDate.trim() || "Verified",
                      description: credDesc.trim() || credTitle.trim(),
                      isPublished: true,
                    },
                    "Added credential."
                  );
                  setCredTitle("");
                  setCredIssuer("");
                  setCredDate("");
                  setCredDesc("");
                }}
                className="rounded-full bg-[#263B32] px-6 py-2.5 text-xs font-semibold text-[#F8F6F0]"
              >
                Add Credential
              </button>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                Credentials ({snapshot.credentials.length})
              </h2>
              {snapshot.credentials.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#82927A]/12 bg-[#F8F6F0] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#1D2722]">{c.title}</p>
                    <p className="text-[#4A5750]">
                      {c.issuer} • {c.dateLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        {
                          action: "upsert_credential",
                          ...c,
                          isPublished: !c.isPublished,
                        },
                        `Updated visibility for "${c.title}"`
                      )
                    }
                    className="rounded-full border border-[#82927A]/35 px-3 py-1 font-semibold text-[#263B32]"
                  >
                    {c.isPublished ? "Published" : "Hidden"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: TESTIMONIALS */}
        {tab === "testimonials" && snapshot && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                Publish Verified Testimonial
              </h2>
              <input
                placeholder="Client Name"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <input
                placeholder="City / Country"
                value={testLoc}
                onChange={(e) => setTestLoc(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <input
                placeholder="Programme / Workshop"
                value={testProgram}
                onChange={(e) => setTestProgram(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                placeholder="Client reflection"
                value={testQuote}
                onChange={(e) => setTestQuote(e.target.value)}
                className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  if (!testName.trim() || !testQuote.trim()) return;
                  runAction(
                    {
                      action: "upsert_testimonial",
                      clientName: testName.trim(),
                      location: testLoc.trim() || "International",
                      programTaken: testProgram.trim() || "Wellness Coaching",
                      quote: testQuote.trim(),
                      mediaType: "text",
                      isPlaceholder: false,
                      isPublished: true,
                    },
                    "Published testimonial."
                  );
                  setTestName("");
                  setTestLoc("");
                  setTestProgram("");
                  setTestQuote("");
                }}
                className="rounded-full bg-[#263B32] px-6 py-2.5 text-xs font-semibold text-[#F8F6F0]"
              >
                Publish
              </button>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-[#1D2722]">
                Published Testimonials ({snapshot.testimonials.length})
              </h2>
              {snapshot.testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#82927A]/12 bg-[#F8F6F0] p-3.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#1D2722]">
                      {t.clientName} ({t.location})
                    </p>
                    <p className="mt-1 text-[#4A5750]">{t.quote}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      runAction(
                        {
                          action: "upsert_testimonial",
                          ...t,
                          isPublished: !(t.isPublished ?? true),
                        },
                        "Updated visibility"
                      )
                    }
                    className="rounded-full border border-[#82927A]/35 px-3 py-1 font-semibold text-[#263B32]"
                  >
                    {t.isPublished === false ? "Hidden" : "Visible"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
