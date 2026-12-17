"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Globe2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CountrySelector } from "@/components/CountrySelector";
import { useSiteModals } from "@/components/SiteShell";
import { FIVE_PILLARS } from "@/data/site-content";
import {
  formatFixedPrice,
  MARKET_COUNTRIES,
  type MarketCountryCode,
  type PricingCatalogConfig,
} from "@/lib/pricing-config";
import { formatSlotInTimezone, istDateTimeToUtcDate } from "@/lib/timezone-slots";

export function WellnessCoachingClient({
  catalog,
}: {
  catalog: PricingCatalogConfig;
}) {
  const {
    selectedMarket,
    setSelectedMarket,
    openTrialBooking,
    openPrivateBooking,
  } = useSiteModals();

  const market = MARKET_COUNTRIES[selectedMarket];
  const privateConfig = catalog.privateCoaching;
  const trialConfig = catalog.trialSession;
  const intlGroup = catalog.internationalGroup;

  // Visitor timezone for converting fixed IST group slots. The server
  // snapshot is the market default so the first client render matches the
  // server HTML; after hydration React reads the visitor's real timezone
  // (avoids hydration mismatch / React error #418).
  const visitorTz = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return (
          Intl.DateTimeFormat().resolvedOptions().timeZone ||
          market.defaultTimezone
        );
      } catch {
        return market.defaultTimezone;
      }
    },
    () => market.defaultTimezone
  );

  // International Group Yoga Quick Enrolment State
  const [groupSlotId, setGroupSlotId] = useState(intlGroup.istSlots[0]?.id ?? "ist-7am");
  const [groupDuration, setGroupDuration] = useState<1 | 3>(1);
  const [groupName, setGroupName] = useState("");
  const [groupEmail, setGroupEmail] = useState("");
  const [groupPhone, setGroupPhone] = useState("");
  const [groupCity, setGroupCity] = useState("");
  const [groupBusy, setGroupBusy] = useState(false);
  const [groupError, setGroupError] = useState<string | null>(null);
  const [groupOrder, setGroupOrder] = useState<{
    mode: "live" | "preview";
    registrationId: string;
    registrationRef: string;
    razorpayOrderId: string;
    amountMinor: number;
    currency: string;
    keyId: string | null;
  } | null>(null);
  const [groupConfirmed, setGroupConfirmed] = useState<{
    registrationRef: string;
    paymentId: string;
  } | null>(null);

  const privatePrice = privateConfig.pricesMinor[selectedMarket];
  const trialPrice = trialConfig.pricesMinor[selectedMarket];

  const isIntlMarket = selectedMarket !== "INDIA";
  const intlCode = (isIntlMarket ? selectedMarket : "USA") as Exclude<
    MarketCountryCode,
    "INDIA"
  >;
  const intlMarket = MARKET_COUNTRIES[intlCode];
  const group1m = intlGroup.oneMonthPricesMinor[intlCode];
  const group3m = intlGroup.threeMonthPricesMinor[intlCode];

  const getLocalEquivalent = (startIst: string, endIst: string) => {
    const todayIst = "2026-12-07";
    const s = istDateTimeToUtcDate(todayIst, startIst);
    const e = istDateTimeToUtcDate(todayIst, endIst);
    const res = formatSlotInTimezone(s, e, visitorTz);
    return res.timeDisplay;
  };

  const handleIntlGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGroupError(null);
    setGroupBusy(true);
    try {
      const res = await fetch("/api/group-yoga/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "INTERNATIONAL",
          marketCode: intlCode,
          batchId: groupSlotId,
          deliveryMode: "ONLINE",
          durationMonths: groupDuration,
          participantGender: "FEMALE",
          fullName: groupName.trim(),
          email: groupEmail.trim(),
          phone: groupPhone.trim(),
          city: groupCity.trim() || intlMarket.countryName,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setGroupError(data.error || "Unable to register.");
        setGroupBusy(false);
        return;
      }
      setGroupOrder(data);

      if (data.mode === "live" && data.keyId && typeof window !== "undefined") {
        const loaded = await new Promise<boolean>((resolve) => {
          if (window.Razorpay) return resolve(true);
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.async = true;
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.body.appendChild(s);
        });
        if (loaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: data.keyId,
            amount: data.amountMinor,
            currency: data.currency,
            name: "Yoga with Suddha — Group Yoga",
            description: data.batchTitle,
            order_id: data.razorpayOrderId,
            prefill: {
              name: groupName.trim(),
              email: groupEmail.trim(),
              contact: groupPhone.trim(),
            },
            theme: { color: "#82927A" },
            handler: async (resp) => {
              await verifyGroupOrder({
                registrationId: data.registrationId,
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature,
                previewMode: false,
              });
            },
          });
          rzp.open();
          return;
        }
      }
    } catch {
      setGroupError("Network error. Please try again.");
    } finally {
      setGroupBusy(false);
    }
  };

  const verifyGroupOrder = async (payload: {
    registrationId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    previewMode: boolean;
  }) => {
    setGroupBusy(true);
    try {
      const res = await fetch("/api/group-yoga/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setGroupError(data.error || "Payment verification failed.");
        return;
      }
      setGroupConfirmed({
        registrationRef: data.registrationRef,
        paymentId: data.razorpayPaymentId,
      });
    } finally {
      setGroupBusy(false);
    }
  };

  return (
    <div className="bg-[#F8F6F0]">
      {/* 1. Private 20-Hour Coaching & Trial Section */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#82927A]/15 pb-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Private 1-to-1 Coaching &amp; Introductory Trial</span>
              </span>
              <h1 className="font-display mt-3 text-4xl font-semibold text-[#1D2722] sm:text-5xl">
                {privateConfig.title}
              </h1>
            </div>
            <CountrySelector
              value={selectedMarket}
              onChange={setSelectedMarket}
            />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Flagship 20-Hour Programme Card */}
            <div className="rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-7 shadow-lg lg:col-span-7 sm:p-9">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6D56]">
                    Introductory Launch Price ({market.label})
                  </p>
                  <p className="font-display mt-2 text-5xl font-semibold text-[#263B32]">
                    {formatFixedPrice(privatePrice, market.currency)}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#EDE8DD] px-4 py-2.5 text-xs font-semibold text-[#263B32]">
                  <p>{privateConfig.weeksDuration} Weeks • Mon–Fri</p>
                  <p>
                    {privateConfig.totalSessions} Sessions ×{" "}
                    {privateConfig.sessionDurationMin} Min (20 Hours)
                  </p>
                </div>
              </div>

              <p className="mt-5 text-base leading-relaxed text-[#4A5750]">
                {privateConfig.subtitle}
              </p>

              {/* 5-Pillar Badges */}
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#263B32] mb-2.5">
                  Built on the Suddha 5-Pillar Wellness Method
                </p>
                <div className="flex flex-wrap gap-2">
                  {FIVE_PILLARS.map((p) => (
                    <span
                      key={p.number}
                      className="rounded-full border border-[#82927A]/20 bg-[#F8F6F0] px-3.5 py-1.5 text-xs font-semibold text-[#263B32]"
                    >
                      {p.number}. {p.title}
                    </span>
                  ))}
                </div>
              </div>

              <ul className="mt-6 space-y-2.5 border-t border-[#82927A]/12 pt-5">
                {privateConfig.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-[#1D2722]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6D56]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openPrivateBooking(selectedMarket)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-7 py-3.5 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
                >
                  <span>Enrol in 20-Hour Programme</span>
                </button>
                {selectedMarket !== "INDIA" ? (
                  <button
                    type="button"
                    onClick={() => openTrialBooking(selectedMarket)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#82927A] px-6 py-3.5 text-sm font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Start with 60-Min Trial</span>
                  </button>
                ) : (
                  <Link
                    href="/india-yoga-classes"
                    className="inline-flex items-center gap-2 rounded-full border border-[#82927A] px-6 py-3.5 text-sm font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                  >
                    <span>Explore India Group Yoga</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Paid 60-Minute Introductory Session Card (USA, UK, AU, UAE only) */}
            {selectedMarket !== "INDIA" ? (
              <div className="flex flex-col justify-between rounded-[2rem] border border-[#82927A]/25 bg-[#263B32] p-7 text-[#F8F6F0] shadow-xl lg:col-span-5 sm:p-9">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D4B7]/35 bg-[#F8F6F0]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E2D4B7]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>One-Time 60-Min Private Session (USA, UK, AU, UAE)</span>
                  </span>
                  <h2 className="font-display mt-4 text-3xl font-semibold">
                    {trialConfig.title}
                  </h2>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-semibold text-[#E2D4B7]">
                      {formatFixedPrice(trialPrice, market.currency)}
                    </span>
                    <span className="text-xs uppercase text-[#F8F6F0]/80">
                      {trialConfig.durationMin}-Minute Private Session
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#F8F6F0]/90">
                    {trialConfig.description}
                  </p>

                  {trialConfig.creditPolicyEnabled && (
                    <div className="mt-6 rounded-2xl border border-[#E2D4B7]/30 bg-[#F8F6F0]/10 p-4 text-xs leading-relaxed text-[#F8F6F0]/90">
                      <p className="font-semibold text-[#E2D4B7]">
                        {trialConfig.creditWindowDays}-Day Trial Fee Credit Policy
                      </p>
                      <p className="mt-1">
                        If you enrol in the 20-Hour Personal Wellness Coaching
                        Programme within {trialConfig.creditWindowDays} calendar
                        days after your introductory session, 100% of your{" "}
                        <strong>
                          {formatFixedPrice(trialPrice, market.currency)}
                        </strong>{" "}
                        trial fee is credited automatically towards your programme
                        investment. (Limit: 1 trial per new client.)
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openTrialBooking(selectedMarket)}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#F8F6F0] px-6 py-4 text-sm font-semibold text-[#263B32] hover:bg-[#E2D4B7]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Book a Trial Session</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col justify-between rounded-[2rem] border border-[#82927A]/25 bg-[#263B32] p-7 text-[#F8F6F0] shadow-xl lg:col-span-5 sm:p-9">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D4B7]/35 bg-[#F8F6F0]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#E2D4B7]">
                    <Users className="h-3.5 w-3.5" />
                    <span>India Classes &amp; Enquiries</span>
                  </span>
                  <h2 className="font-display mt-4 text-3xl font-semibold">
                    Looking to Join from India?
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#F8F6F0]/90">
                    The 60-minute paid introductory trial session is reserved
                    exclusively for USA, UK, Australia, and UAE / Dubai
                    residents. For Indian clients, join our daily India Group
                    Yoga batches or send an enquiry directly.
                  </p>
                </div>
                <div className="mt-8 flex flex-col gap-3">
                  <Link
                    href="/india-yoga-classes"
                    className="inline-flex w-full items-center justify-center rounded-full bg-[#F8F6F0] px-6 py-3.5 text-sm font-semibold text-[#263B32] hover:bg-[#E2D4B7]"
                  >
                    View India Group Yoga (₹800 / ₹1,800)
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex w-full items-center justify-center rounded-full border border-[#E2D4B7]/45 px-6 py-3 text-sm font-semibold text-[#E2D4B7]"
                  >
                    Send Coaching Enquiry
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#82927A]/20 bg-[#EDE8DD] p-4 text-xs leading-relaxed text-[#4A5750]">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#5B6D56]" />
            <p>
              <strong>Wellness Coaching Scope:</strong> Personalised yoga,
              mindset, lifestyle, nutrition guidance and breathwork coaching is
              non-clinical and does not constitute medical treatment, disease
              reversal guarantees, or mental-health therapy. For non-clinical
              emotional stress support, visit{" "}
              <Link
                href="/emotional-wellbeing"
                className="font-semibold text-[#263B32] underline"
              >
                Emotional Wellbeing Support
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      {/* 2. International Live Online Group Yoga */}
      <section className="bg-[#EDE8DD] py-16 sm:py-20 border-t border-[#82927A]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                <Users className="h-3.5 w-3.5" />
                <span>Live Interactive Online Group Classes</span>
              </span>
              <h2 className="font-display mt-3 text-3xl font-semibold text-[#1D2722] sm:text-4xl">
                {intlGroup.title}
              </h2>
              <p className="mt-2 text-sm text-[#4A5750] sm:text-base">
                {intlGroup.subtitle}
              </p>
            </div>
            {selectedMarket === "INDIA" && (
              <Link
                href="/india-yoga-classes"
                className="rounded-full bg-[#263B32] px-5 py-2.5 text-xs font-semibold text-[#F8F6F0]"
              >
                Switch to India Group Yoga (₹800 / ₹1,800) &rarr;
              </Link>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Fixed IST Timings + Local Time Equivalent */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-3xl border border-[#82927A]/20 bg-[#FFFEFA] p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6D56]">
                  Fixed Live Online Batches ({intlGroup.sessionDurationMin} Min)
                </p>
                <div className="mt-4 space-y-3">
                  {intlGroup.istSlots.map((slot) => {
                    const active = groupSlotId === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setGroupSlotId(slot.id)}
                        className={`w-full rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? "border-[#82927A] bg-[#F8F6F0] ring-2 ring-[#82927A]/25"
                            : "border-[#82927A]/18 hover:border-[#82927A]/45"
                        }`}
                      >
                        <p className="flex items-center gap-2 text-sm font-semibold text-[#1D2722]">
                          <Clock className="h-4 w-4 text-[#5B6D56]" />
                          <span>{slot.label}</span>
                        </p>
                        <p className="mt-1 text-xs text-[#4A5750]">
                          Your local time ({visitorTz}):{" "}
                          <strong className="text-[#263B32]">
                            {getLocalEquivalent(slot.startIst, slot.endIst)}
                          </strong>
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1-Month vs 3-Month Plans for Selected International Country */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setGroupDuration(1)}
                  className={`rounded-3xl border p-5 text-left transition-all ${
                    groupDuration === 1
                      ? "border-[#82927A] bg-[#FFFEFA] ring-2 ring-[#82927A]/25"
                      : "border-[#82927A]/18 bg-[#FFFEFA]"
                  }`}
                >
                  <p className="text-xs font-semibold uppercase text-[#5B6D56]">
                    1 Month
                  </p>
                  <p className="font-display mt-2 text-3xl font-semibold text-[#263B32]">
                    {formatFixedPrice(group1m, intlMarket.currency)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#4A5750]">
                    {intlMarket.label} • {intlMarket.currency}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setGroupDuration(3)}
                  className={`rounded-3xl border p-5 text-left transition-all ${
                    groupDuration === 3
                      ? "border-[#82927A] bg-[#FFFEFA] ring-2 ring-[#82927A]/25"
                      : "border-[#82927A]/18 bg-[#FFFEFA]"
                  }`}
                >
                  <p className="text-xs font-semibold uppercase text-[#5B6D56]">
                    3 Months
                  </p>
                  <p className="font-display mt-2 text-3xl font-semibold text-[#263B32]">
                    {formatFixedPrice(group3m, intlMarket.currency)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#4A5750]">
                    {intlMarket.label} • {intlMarket.currency}
                  </p>
                </button>
              </div>
            </div>

            {/* International Group Registration Form */}
            <div className="rounded-3xl border border-[#82927A]/20 bg-[#FFFEFA] p-7 lg:col-span-7">
              <h3 className="font-display text-2xl font-semibold text-[#1D2722]">
                Join International Live Online Group Yoga (
                {formatFixedPrice(
                  groupDuration === 1 ? group1m : group3m,
                  intlMarket.currency
                )}{" "}
                {intlMarket.currency})
              </h3>
              <p className="mt-1 text-xs text-[#4A5750]">
                Live online classes follow the fixed IST schedule selected on
                the left.
              </p>

              {groupConfirmed ? (
                <div className="mt-6 rounded-2xl border border-[#82927A]/25 bg-[#EDE8DD] p-6 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#263B32]" />
                  <p className="font-display text-2xl font-semibold text-[#263B32]">
                    Group Yoga Membership Confirmed!
                  </p>
                  <p className="text-xs text-[#4A5750]">
                    Ref: <strong>{groupConfirmed.registrationRef}</strong> •
                    Payment ID: <code>{groupConfirmed.paymentId}</code>
                  </p>
                </div>
              ) : groupOrder && groupOrder.mode === "preview" ? (
                <div className="mt-6 space-y-3 rounded-2xl border border-[#B69B65] bg-[#F8F6F0] p-5">
                  <p className="text-xs font-semibold text-[#7A5E2A]">
                    Preview Checkout Mode
                  </p>
                  <button
                    type="button"
                    disabled={groupBusy}
                    onClick={() =>
                      verifyGroupOrder({
                        registrationId: groupOrder.registrationId,
                        razorpayOrderId: groupOrder.razorpayOrderId,
                        razorpayPaymentId: `pay_intlgrp_${Date.now()}`,
                        razorpaySignature: "preview",
                        previewMode: true,
                      })
                    }
                    className="rounded-full bg-[#263B32] px-6 py-2.5 text-sm font-semibold text-[#F8F6F0]"
                  >
                    Simulate Verified Group Payment
                  </button>
                </div>
              ) : (
                <form onSubmit={handleIntlGroupSubmit} className="mt-5 space-y-4">
                  {groupError && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{groupError}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <input
                      required
                      placeholder="Full Name *"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      className="rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Email Address *"
                      value={groupEmail}
                      onChange={(e) => setGroupEmail(e.target.value)}
                      className="rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm"
                    />
                    <input
                      required
                      type="tel"
                      placeholder={`WhatsApp (${intlMarket.dialCode} ...)`}
                      value={groupPhone}
                      onChange={(e) => setGroupPhone(e.target.value)}
                      className="rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm"
                    />
                    <input
                      placeholder={`City (${intlMarket.countryName})`}
                      value={groupCity}
                      onChange={(e) => setGroupCity(e.target.value)}
                      className="rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={groupBusy}
                    className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-7 py-3 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
                  >
                    {groupBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>
                      Enrol for {groupDuration}{" "}
                      {groupDuration === 1 ? "Month" : "Months"} (
                      {formatFixedPrice(
                        groupDuration === 1 ? group1m : group3m,
                        intlMarket.currency
                      )}
                      )
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
