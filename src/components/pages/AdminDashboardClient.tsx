"use client";

import {
  Award,
  Calendar,
  CheckCircle2,
  Database,
  DollarSign,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type {
  CredentialCategoryKey,
  CredentialItem,
  MembershipPlanItem,
  TestimonialItem,
  WellnessCoachingConfig,
  YogaBatchItem,
} from "@/data/site-content";
import { formatMinorCurrency } from "@/lib/currencies";
import type {
  ClassRegistrationRecord,
  DiscoveryCallRecord,
  EnquiryRecord,
} from "@/lib/platform-store";

interface SnapshotData {
  databaseConnected: boolean;
  credentials: CredentialItem[];
  testimonials: TestimonialItem[];
  batches: YogaBatchItem[];
  memberships: MembershipPlanItem[];
  wellnessConfig: WellnessCoachingConfig;
  discoveryCalls: DiscoveryCallRecord[];
  enquiries: EnquiryRecord[];
  classRegistrations: ClassRegistrationRecord[];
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
}

type AdminTab =
  | "leads"
  | "pricing"
  | "india"
  | "credentials"
  | "testimonials";

export function AdminDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [usingDefaultPw, setUsingDefaultPw] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<SnapshotData | null>(null);
  const [tab, setTab] = useState<AdminTab>("leads");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Editable Wellness Pricing State
  const [wcTitle, setWcTitle] = useState("");
  const [wcSubtitle, setWcSubtitle] = useState("");
  const [wcUsd, setWcUsd] = useState(499);
  const [wcGbp, setWcGbp] = useState(499);
  const [wcAud, setWcAud] = useState(769);
  const [wcInr, setWcInr] = useState(41999);
  const [wcNote, setWcNote] = useState("");

  // New Credential Form
  const [credTitle, setCredTitle] = useState("");
  const [credCategory, setCredCategory] =
    useState<CredentialCategoryKey>("YOGA_WELLNESS");
  const [credIssuer, setCredIssuer] = useState("");
  const [credDate, setCredDate] = useState("");
  const [credDesc, setCredDesc] = useState("");

  // New Testimonial Form
  const [testName, setTestName] = useState("");
  const [testLoc, setTestLoc] = useState("");
  const [testProgram, setTestProgram] = useState("");
  const [testQuote, setTestQuote] = useState("");

  // New Batch Form
  const [batchTitle, setBatchTitle] = useState("");
  const [batchMode, setBatchMode] = useState<"ONLINE" | "OFFLINE" | "HYBRID">(
    "ONLINE"
  );
  const [batchDays, setBatchDays] = useState("Monday – Friday");
  const [batchTime, setBatchTime] = useState("7:30 AM – 8:30 AM IST");
  const [batchLocation, setBatchLocation] = useState("Live Interactive Zoom");

  const loadSnapshot = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard");
    if (!res.ok) return;
    const data = (await res.json()) as SnapshotData;
    setSnapshot(data);
    setWcTitle(data.wellnessConfig.title);
    setWcSubtitle(data.wellnessConfig.subtitle);
    setWcUsd(Math.round(data.wellnessConfig.priceUsdMinor / 100));
    setWcGbp(Math.round(data.wellnessConfig.priceGbpMinor / 100));
    setWcAud(Math.round(data.wellnessConfig.priceAudMinor / 100));
    setWcInr(Math.round(data.wellnessConfig.priceInrMinor / 100));
    setWcNote(data.wellnessConfig.isPriceEditableNote);
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setUsingDefaultPw(Boolean(d.usingDefaultPassword));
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
    if (!res.ok) {
      setAuthError("Incorrect password.");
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
    if (res.ok) {
      setStatusMessage(feedback);
      await loadSnapshot();
    }
  };

  if (!authChecked) {
    return (
      <div className="py-24 text-center text-sm text-[#4D594B]">
        Checking admin session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="bg-[#FCF8F0] py-20 px-4">
        <div className="mx-auto max-w-md rounded-[2rem] border border-[#547C50]/25 bg-[#FFFDF8] p-8 shadow-xl">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#547C50]/12 text-[#2E5228]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-semibold text-[#1F291E]">
            Yoga with Suddha Admin
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#4D594B]">
            Manage programmes, pricing, India yoga batches, attendance,
            credentials, testimonials and leads.
          </p>
          {usingDefaultPw && (
            <p className="mt-3 rounded-xl bg-[#F6EFE2] p-3 text-xs text-[#7A5E2A]">
              Local dev mode: set <code>ADMIN_PASSWORD</code> in{" "}
              <code>.env</code> for production. Default local password:{" "}
              <code>SuddhaAdmin@2026</code>
            </p>
          )}
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            {authError && (
              <p className="text-xs font-medium text-red-700">{authError}</p>
            )}
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-3 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#547C50] py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
            >
              Sign In to Admin Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FCF8F0] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#547C50]/18 pb-6">
          <div>
            <h1 className="font-display text-3xl font-semibold text-[#1F291E]">
              Platform Admin Dashboard
            </h1>
            <p className="mt-1 flex items-center gap-2 text-xs text-[#4D594B]">
              <Database className="h-3.5 w-3.5 text-[#547C50]" />
              <span>
                {snapshot?.databaseConnected
                  ? "Connected to MySQL via Prisma"
                  : "Preview Store Active (connect DATABASE_URL in .env for persistent MySQL)"}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadSnapshot}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#547C50]/30 px-4 py-2 text-xs font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1E3B1A] px-4 py-2 text-xs font-semibold text-[#FCF8F0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#547C50]/30 bg-[#F6EFE2] px-4 py-3 text-sm font-medium text-[#2E5228]">
            <CheckCircle2 className="h-4 w-4" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "leads", label: "Leads, Discovery Calls & Bookings", icon: Calendar },
            { id: "pricing", label: "Wellness Pricing & Copy", icon: DollarSign },
            { id: "india", label: "India Batches & Attendance", icon: Users },
            { id: "credentials", label: "Credentials Manager", icon: Award },
            { id: "testimonials", label: "Testimonials Manager", icon: MessageSquare },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  tab === t.id
                    ? "bg-[#547C50] text-[#FCF8F0]"
                    : "border border-[#547C50]/25 bg-[#FFFDF8] text-[#2E5228] hover:bg-[#F6EFE2]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LEADS */}
        {tab === "leads" && snapshot && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                Discovery Call Requests ({snapshot.discoveryCalls.length})
              </h2>
              <div className="mt-4 space-y-3">
                {snapshot.discoveryCalls.length === 0 && (
                  <p className="text-xs text-[#4D594B]">
                    No discovery call requests recorded yet.
                  </p>
                )}
                {snapshot.discoveryCalls.map((call) => (
                  <div
                    key={call.id}
                    className="rounded-2xl border border-[#547C50]/12 bg-[#FCF8F0] p-4 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-[#2E5228]">
                      <span>
                        {call.fullName} ({call.reference})
                      </span>
                      <span>{call.status}</span>
                    </div>
                    <p>
                      {call.email} • {call.whatsappCode} {call.whatsappNumber}
                    </p>
                    <p>
                      {call.country} • {call.timezone} • {call.preferredSlot}
                    </p>
                    <div className="pt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            {
                              action: "update_lead_status",
                              kind: "discovery_call",
                              id: call.id,
                              status: "SCHEDULED",
                            },
                            `Marked ${call.reference} as SCHEDULED`
                          )
                        }
                        className="rounded-full border border-[#547C50]/35 px-3 py-1 font-semibold text-[#2E5228]"
                      >
                        Mark Scheduled
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                Training Proposals &amp; Enquiries ({snapshot.enquiries.length})
              </h2>
              <div className="mt-4 space-y-3">
                {snapshot.enquiries.length === 0 && (
                  <p className="text-xs text-[#4D594B]">
                    No enquiries recorded yet.
                  </p>
                )}
                {snapshot.enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="rounded-2xl border border-[#547C50]/12 bg-[#FCF8F0] p-4 text-xs space-y-1"
                  >
                    <div className="flex justify-between font-semibold text-[#2E5228]">
                      <span>
                        {enq.fullName} ({enq.enquiryType})
                      </span>
                      <span>{enq.status}</span>
                    </div>
                    <p>
                      {enq.email}{" "}
                      {enq.organisation ? `• ${enq.organisation}` : ""}
                    </p>
                    <p className="text-[#4D594B]">{enq.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WELLNESS PRICING */}
        {tab === "pricing" && (
          <div className="max-w-2xl rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
              Edit Holistic Wellness Coaching Pricing &amp; Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Title</label>
                <input
                  value={wcTitle}
                  onChange={(e) => setWcTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Subtitle
                </label>
                <textarea
                  rows={2}
                  value={wcSubtitle}
                  onChange={(e) => setWcSubtitle(e.target.value)}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Price (USD $)
                </label>
                <input
                  type="number"
                  value={wcUsd}
                  onChange={(e) => setWcUsd(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Price (GBP £)
                </label>
                <input
                  type="number"
                  value={wcGbp}
                  onChange={(e) => setWcGbp(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Price (AUD A$)
                </label>
                <input
                  type="number"
                  value={wcAud}
                  onChange={(e) => setWcAud(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Price (INR ₹)
                </label>
                <input
                  type="number"
                  value={wcInr}
                  onChange={(e) => setWcInr(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Pricing Note
                </label>
                <textarea
                  rows={2}
                  value={wcNote}
                  onChange={(e) => setWcNote(e.target.value)}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                runAction(
                  {
                    action: "update_wellness_config",
                    title: wcTitle,
                    subtitle: wcSubtitle,
                    priceUsdMinor: Math.round(wcUsd * 100),
                    priceGbpMinor: Math.round(wcGbp * 100),
                    priceAudMinor: Math.round(wcAud * 100),
                    priceInrMinor: Math.round(wcInr * 100),
                    isPriceEditableNote: wcNote,
                  },
                  "Updated Wellness Coaching pricing & copy."
                )
              }
              className="rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
            >
              Save Wellness Coaching Settings
            </button>
          </div>
        )}

        {/* TAB 3: INDIA BATCHES & ATTENDANCE */}
        {tab === "india" && snapshot && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                India Yoga Batches ({snapshot.batches.length})
              </h2>
              <div className="space-y-2.5">
                {snapshot.batches.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#547C50]/15 bg-[#FCF8F0] p-3.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1F291E]">{b.title}</p>
                      <p className="text-[#4D594B]">
                        {b.mode} • {b.daysLabel} • {b.timeLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          {
                            action: "upsert_batch",
                            ...b,
                            isActive: !b.isActive,
                          },
                          `Updated batch "${b.title}"`
                        )
                      }
                      className="rounded-full border border-[#547C50]/35 px-3 py-1 font-semibold text-[#2E5228]"
                    >
                      {b.isActive ? "Active" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#547C50]/15 pt-4 space-y-3">
                <p className="text-xs font-semibold uppercase text-[#547C50]">
                  Add New Yoga Batch
                </p>
                <input
                  placeholder="Batch title (e.g., Weekend Therapeutic Batch)"
                  value={batchTitle}
                  onChange={(e) => setBatchTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={batchMode}
                    onChange={(e) =>
                      setBatchMode(e.target.value as typeof batchMode)
                    }
                    className="rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                  >
                    <option value="ONLINE">ONLINE</option>
                    <option value="OFFLINE">OFFLINE</option>
                    <option value="HYBRID">HYBRID</option>
                  </select>
                  <input
                    value={batchDays}
                    onChange={(e) => setBatchDays(e.target.value)}
                    placeholder="Days"
                    className="rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                  />
                  <input
                    value={batchTime}
                    onChange={(e) => setBatchTime(e.target.value)}
                    placeholder="Time (IST)"
                    className="rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                  />
                  <input
                    value={batchLocation}
                    onChange={(e) => setBatchLocation(e.target.value)}
                    placeholder="Location / Zoom"
                    className="rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!batchTitle.trim()) return;
                    runAction(
                      {
                        action: "upsert_batch",
                        title: batchTitle.trim(),
                        mode: batchMode,
                        daysLabel: batchDays,
                        timeLabel: batchTime,
                        locationLabel: batchLocation,
                        levelLabel: "All Levels",
                        isActive: true,
                      },
                      "Added new Yoga Batch."
                    );
                    setBatchTitle("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#547C50] px-5 py-2 text-xs font-semibold text-[#FCF8F0]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Batch</span>
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                India Class Members &amp; Attendance (
                {snapshot.classRegistrations.length})
              </h2>
              {snapshot.classRegistrations.length === 0 ? (
                <p className="text-xs text-[#4D594B]">
                  No India class registrations yet. Members enrolling via{" "}
                  <code>/india-yoga-classes</code> appear here for attendance
                  and membership management.
                </p>
              ) : (
                <div className="space-y-3">
                  {snapshot.classRegistrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#547C50]/15 bg-[#FCF8F0] p-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#1F291E]">
                          {reg.fullName} ({reg.registrationRef})
                        </p>
                        <p className="text-[#4D594B]">
                          {reg.planName} •{" "}
                          {formatMinorCurrency(reg.amountInrMinor, "INR")} •{" "}
                          {reg.paymentStatus}
                        </p>
                        <p className="font-medium text-[#2E5228]">
                          Sessions Attended: {reg.attendanceCount}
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
                        className="rounded-full bg-[#547C50] px-3.5 py-1.5 font-semibold text-[#FCF8F0]"
                      >
                        +1 Attendance
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: CREDENTIALS */}
        {tab === "credentials" && snapshot && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                Add New Certificate / Qualification
              </h2>
              <p className="text-xs text-[#4D594B]">
                Add Kids Yoga, Certified Life Coach or NLP Practitioner here
                once certificates are supplied.
              </p>
              <input
                placeholder="Certificate / Programme Title"
                value={credTitle}
                onChange={(e) => setCredTitle(e.target.value)}
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
              />
              <select
                value={credCategory}
                onChange={(e) =>
                  setCredCategory(e.target.value as CredentialCategoryKey)
                }
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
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
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
              />
              <input
                placeholder="Award / Completion Date"
                value={credDate}
                onChange={(e) => setCredDate(e.target.value)}
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Short factual description"
                value={credDesc}
                onChange={(e) => setCredDesc(e.target.value)}
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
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
                    "Added new credential to /credentials."
                  );
                  setCredTitle("");
                  setCredIssuer("");
                  setCredDate("");
                  setCredDesc("");
                }}
                className="rounded-full bg-[#547C50] px-6 py-2.5 text-xs font-semibold text-[#FCF8F0]"
              >
                Add Credential
              </button>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6 space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                Existing Credentials ({snapshot.credentials.length})
              </h2>
              {snapshot.credentials.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#547C50]/12 bg-[#FCF8F0] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#1F291E]">{c.title}</p>
                    <p className="text-[#4D594B]">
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
                        `Toggled visibility for "${c.title}"`
                      )
                    }
                    className="rounded-full border border-[#547C50]/35 px-3 py-1 font-semibold text-[#2E5228]"
                  >
                    {c.isPublished ? "Published" : "Hidden"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: TESTIMONIALS */}
        {tab === "testimonials" && snapshot && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                Add Verified Client Testimonial
              </h2>
              <input
                placeholder="Client Name"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
              />
              <input
                placeholder="Location (e.g., London, UK)"
                value={testLoc}
                onChange={(e) => setTestLoc(e.target.value)}
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
              />
              <input
                placeholder="Programme / Workshop"
                value={testProgram}
                onChange={(e) => setTestProgram(e.target.value)}
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                placeholder="Verified client quote"
                value={testQuote}
                onChange={(e) => setTestQuote(e.target.value)}
                className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-3 py-2 text-sm"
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
                    "Published new client testimonial."
                  );
                  setTestName("");
                  setTestLoc("");
                  setTestProgram("");
                  setTestQuote("");
                }}
                className="rounded-full bg-[#547C50] px-6 py-2.5 text-xs font-semibold text-[#FCF8F0]"
              >
                Publish Testimonial
              </button>
            </div>

            <div className="lg:col-span-7 rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6 space-y-2.5">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                Testimonials ({snapshot.testimonials.length})
              </h2>
              {snapshot.testimonials.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-[#547C50]/12 bg-[#FCF8F0] p-3.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#1F291E]">
                      {t.clientName} ({t.location})
                    </p>
                    <p className="mt-1 text-[#4D594B]">{t.quote}</p>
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
                        `Updated testimonial visibility`
                      )
                    }
                    className="shrink-0 rounded-full border border-[#547C50]/35 px-3 py-1 font-semibold text-[#2E5228]"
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
