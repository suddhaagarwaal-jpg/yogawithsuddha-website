"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  formatFixedPrice,
  MARKET_COUNTRIES,
  MARKET_COUNTRY_LIST,
  type MarketCountryCode,
  type TrialSessionConfig,
} from "@/lib/pricing-config";
import type { ComputedTimeSlot } from "@/lib/timezone-slots";

interface TrialBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMarket: MarketCountryCode;
  trialConfig: TrialSessionConfig;
}

type TrialStep = 1 | 2 | 3 | 4;

const GOALS = [
  "Energy, posture & daily lifestyle balance",
  "Flexibility, strength & mindful movement",
  "Stress management & calm breathwork",
  "Holistic 20-Hour Personal Coaching assessment",
  "Other personal wellness goal",
];

function detectInitialTimezone(fallback: string): string {
  if (typeof window === "undefined") return fallback;
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || fallback;
  } catch {
    return fallback;
  }
}

export function TrialBookingModal({
  isOpen,
  onClose,
  initialMarket,
  trialConfig,
}: TrialBookingModalProps) {
  const trialCountries = MARKET_COUNTRY_LIST.filter((m) => m.code !== "INDIA");
  const normalizedInitial: MarketCountryCode =
    initialMarket === "INDIA" ? "USA" : initialMarket;
  const [step, setStep] = useState<TrialStep>(1);
  const [marketCode, setMarketCode] =
    useState<MarketCountryCode>(normalizedInitial);
  const market = MARKET_COUNTRIES[marketCode];

  const [clientTimezone, setClientTimezone] = useState<string>(() =>
    detectInitialTimezone(market.defaultTimezone)
  );
  const [slotsByDate, setSlotsByDate] = useState<
    Record<string, ComputedTimeSlot[]>
  >({});
  const [selectedDateIst, setSelectedDateIst] = useState<string>("");
  const [selectedSlot, setSelectedSlot] = useState<ComputedTimeSlot | null>(null);

  // Customer info fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappCode, setWhatsappCode] = useState(market.dialCode);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [goal, setGoal] = useState(GOALS[0]);
  const [notes, setNotes] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Payment state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderState, setOrderState] = useState<{
    mode: "live" | "preview";
    trialBookingId: string;
    bookingReference: string;
    razorpayOrderId: string;
    amountMinor: number;
    currency: string;
    keyId: string | null;
  } | null>(null);
  const [confirmed, setConfirmed] = useState<{
    bookingReference: string;
    razorpayPaymentId: string;
  } | null>(null);

  const availableDates = useMemo(() => Object.keys(slotsByDate), [slotsByDate]);

  const [loadedForTz, setLoadedForTz] = useState<string | null>(null);
  const loadingSlots = isOpen && loadedForTz !== clientTimezone;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch(
      `/api/trial-bookings/availability?timezone=${encodeURIComponent(
        clientTimezone
      )}&days=21`
    )
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const map = (data.slotsByDate || {}) as Record<
          string,
          ComputedTimeSlot[]
        >;
        setSlotsByDate(map);
        const dates = Object.keys(map);
        if (dates.length > 0) {
          const nextDate = dates.includes(selectedDateIst)
            ? selectedDateIst
            : dates[0];
          setSelectedDateIst(nextDate);
          setSelectedSlot((prev) =>
            prev && map[nextDate]?.some((s) => s.slotStartUtc === prev.slotStartUtc)
              ? prev
              : map[nextDate]?.[0] ?? null
          );
        }
      })
      .catch(() => {
        if (active) setErrorMsg("Unable to load available slots.");
      })
      .finally(() => {
        if (active) setLoadedForTz(clientTimezone);
      });

    return () => {
      active = false;
    };
  }, [isOpen, clientTimezone, selectedDateIst]);

  const handleMarketChange = (code: MarketCountryCode) => {
    setMarketCode(code);
    const next = MARKET_COUNTRIES[code];
    setWhatsappCode(next.dialCode);
    setClientTimezone(next.defaultTimezone);
  };

  const trialPriceMinor = trialConfig.pricesMinor[marketCode];
  const trialPriceFormatted = formatFixedPrice(trialPriceMinor, market.currency);

  const handleCreateTrialOrder = async () => {
    if (!selectedSlot) {
      setErrorMsg("Please choose an available date and time slot.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg("Please accept the booking and cancellation terms.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/trial-bookings/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          marketCode,
          fullName: fullName.trim(),
          email: email.trim(),
          whatsappCode: whatsappCode.trim(),
          whatsappNumber: whatsappNumber.trim(),
          clientTimezone,
          slotStartUtc: selectedSlot.slotStartUtc,
          slotEndUtc: selectedSlot.slotEndUtc,
          slotDateIst: selectedSlot.slotDateIst,
          slotTimeIst: selectedSlot.slotTimeIst,
          goal,
          notes: notes.trim() || undefined,
          acceptedTerms: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to reserve slot.");
        setSubmitting(false);
        return;
      }

      setOrderState(data);
      setStep(3);

      if (data.mode === "live" && data.keyId && typeof window !== "undefined") {
        const scriptLoaded = await new Promise<boolean>((resolve) => {
          if (window.Razorpay) return resolve(true);
          const s = document.createElement("script");
          s.src = "https://checkout.razorpay.com/v1/checkout.js";
          s.async = true;
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.body.appendChild(s);
        });

        if (scriptLoaded && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: data.keyId,
            amount: data.amountMinor,
            currency: data.currency,
            name: "Yoga with Suddha",
            description: "60-Minute Introductory Session",
            order_id: data.razorpayOrderId,
            prefill: {
              name: fullName.trim(),
              email: email.trim(),
              contact: `${whatsappCode}${whatsappNumber.replace(/\D/g, "")}`,
            },
            theme: { color: "#547C50" },
            handler: async (resp) => {
              await verifyTrialPayment({
                trialBookingId: data.trialBookingId,
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature,
                previewMode: false,
              });
            },
            modal: {
              ondismiss: () => {
                setErrorMsg(
                  "Payment window closed before completion. You may retry below."
                );
                setSubmitting(false);
              },
            },
          });
          rzp.open();
          return;
        }
      }
      setSubmitting(false);
    } catch {
      setErrorMsg("Network error creating trial order.");
      setSubmitting(false);
    }
  };

  const verifyTrialPayment = async (payload: {
    trialBookingId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    previewMode: boolean;
  }) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/trial-bookings/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setErrorMsg(data.error || "Payment verification failed.");
        setSubmitting(false);
        return;
      }
      setConfirmed({
        bookingReference: data.bookingReference,
        razorpayPaymentId: data.razorpayPaymentId,
      });
      setStep(4);
    } catch {
      setErrorMsg("Unable to verify payment.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Book a 60-Minute Introductory Session"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3B1A]/65 p-3 backdrop-blur-sm sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-[#547C50]/25 bg-[#FCF8F0] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#547C50]/15 bg-[#F6EFE2] px-6 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                Step {step} of 4 • 60-Minute Introductory Session
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1F291E]">
                {step === 1 && "Select Country, Date & Time"}
                {step === 2 && "Your Details & Booking Terms"}
                {step === 3 && "Complete Secure Payment"}
                {step === 4 && "Introductory Session Confirmed"}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-full p-2 text-[#4D594B] hover:bg-[#FCF8F0]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {errorMsg && (
              <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* STEP 1: Country, Date & Available Time Slots */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#547C50]/18 bg-[#FFFDF8] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#1F291E]">
                      {trialConfig.title}
                    </p>
                    <p className="text-xs text-[#4D594B] mt-0.5">
                      60 minutes • Private 1-to-1 online session •{" "}
                      {trialConfig.creditPolicyEnabled
                        ? `100% credited if enrolling within ${trialConfig.creditWindowDays} days`
                        : "Introductory session"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-3xl font-semibold text-[#2E5228]">
                      {trialPriceFormatted}
                    </p>
                    <p className="text-[11px] text-[#4D594B]">
                      {market.currency}
                    </p>
                  </div>
                </div>

                {/* Country & Timezone */}
                <p className="rounded-xl border border-[#547C50]/20 bg-[#F6EFE2] px-3.5 py-2.5 text-xs text-[#2E5228]">
                  Introductory 60-minute trial sessions are exclusively for{" "}
                  <strong>USA, UK, Australia &amp; UAE / Dubai</strong>{" "}
                  clients. Slots automatically exclude Sudha&apos;s 7:00–8:00 AM
                  IST &amp; 11:00–12:00 PM IST group classes and all
                  already-booked sessions.
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                      1. Select Country (USA, UK, Australia, UAE)
                    </label>
                    <select
                      value={marketCode}
                      onChange={(e) =>
                        handleMarketChange(e.target.value as MarketCountryCode)
                      }
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-3.5 py-2.5 text-sm font-medium text-[#1F291E]"
                    >
                      {trialCountries.map((m) => (
                        <option key={m.code} value={m.code}>
                          {m.label} — {formatFixedPrice(trialConfig.pricesMinor[m.code], m.currency)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                      Your Local Timezone (DST-Aware)
                    </label>
                    <div className="relative flex items-center">
                      <Globe className="absolute left-3 h-4 w-4 text-[#547C50]" />
                      <input
                        type="text"
                        value={clientTimezone}
                        onChange={(e) => setClientTimezone(e.target.value)}
                        className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] pl-9 pr-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Calendar Dates */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-2">
                    2. Select an Available Date
                  </label>
                  {loadingSlots ? (
                    <p className="text-xs text-[#4D594B] flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Loading real-time availability...
                    </p>
                  ) : availableDates.length === 0 ? (
                    <p className="text-sm text-[#4D594B]">
                      No available trial dates in the next 3 weeks. Please check
                      back shortly or contact Sudha.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {availableDates.slice(0, 12).map((dateStr) => {
                        const active = selectedDateIst === dateStr;
                        const label = slotsByDate[dateStr]?.[0]?.clientDateDisplay || dateStr;
                        return (
                          <button
                            key={dateStr}
                            type="button"
                            onClick={() => {
                              setSelectedDateIst(dateStr);
                              setSelectedSlot(slotsByDate[dateStr]?.[0] ?? null);
                            }}
                            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                              active
                                ? "border-[#547C50] bg-[#547C50] text-[#FCF8F0]"
                                : "border-[#547C50]/20 bg-[#FFFDF8] text-[#2E5228] hover:bg-[#F6EFE2]"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Available Slots */}
                {selectedDateIst && slotsByDate[selectedDateIst] && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-2">
                      3. Select an Available 60-Minute Slot
                    </label>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {slotsByDate[selectedDateIst].map((slot) => {
                        const active =
                          selectedSlot?.slotStartUtc === slot.slotStartUtc;
                        return (
                          <button
                            key={slot.slotStartUtc}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`rounded-2xl border p-3 text-left transition-all ${
                              active
                                ? "border-[#547C50] bg-[#FFFDF8] ring-2 ring-[#547C50]/25"
                                : "border-[#547C50]/18 bg-[#FFFDF8] hover:border-[#547C50]/45"
                            }`}
                          >
                            <p className="flex items-center gap-1.5 text-sm font-semibold text-[#1F291E]">
                              <Clock className="h-3.5 w-3.5 text-[#547C50]" />
                              <span>{slot.clientTimeDisplay}</span>
                            </p>
                            <p className="mt-1 text-[11px] text-[#4D594B]">
                              IST: {slot.istDisplay}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: Customer Details & Terms */}
            {step === 2 && selectedSlot && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#547C50]/18 bg-[#F6EFE2] p-4 text-xs space-y-1">
                  <p className="font-semibold text-[#2E5228]">
                    Selected Appointment ({trialPriceFormatted} {market.currency})
                  </p>
                  <p className="text-[#1F291E]">
                    Your Local Time: <strong>{selectedSlot.clientDateDisplay}</strong>,{" "}
                    {selectedSlot.clientTimeDisplay} ({selectedSlot.clientTimezone})
                  </p>
                  <p className="text-[#4D594B]">
                    Indian Standard Time: {selectedSlot.istDisplay}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                      Full Name *
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                      WhatsApp / Mobile *
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={whatsappCode}
                        onChange={(e) => setWhatsappCode(e.target.value)}
                        className="w-20 rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-3 py-2.5 text-sm"
                      />
                      <input
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="Number"
                        className="flex-1 rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                      Main Wellness or Coaching Goal *
                    </label>
                    <select
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                    >
                      {GOALS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                      Optional Additional Information (non-clinical)
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Share your general routine or questions (please omit sensitive medical records)..."
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] p-3.5 text-xs text-[#4D594B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 accent-[#547C50]"
                  />
                  <span>
                    I understand this is a 60-minute non-clinical wellness
                    introductory session, agree to the{" "}
                    <Link
                      href="/refund-policy"
                      target="_blank"
                      className="underline text-[#2E5228]"
                    >
                      Cancellation &amp; Refund Policy
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/wellness-disclaimer"
                      target="_blank"
                      className="underline text-[#2E5228]"
                    >
                      Wellness Disclaimer
                    </Link>
                    , and note that 100% of this fee is credited if I enrol in
                    the 20-Hour Programme within {trialConfig.creditWindowDays}{" "}
                    calendar days.
                  </span>
                </label>
              </div>
            )}

            {/* STEP 3: Payment Checkout */}
            {step === 3 && orderState && (
              <div className="space-y-4">
                {orderState.mode === "live" ? (
                  <div className="text-center py-4 space-y-3">
                    <ShieldCheck className="mx-auto h-10 w-10 text-[#547C50]" />
                    <p className="font-display text-2xl font-semibold text-[#1F291E]">
                      Complete Payment via Razorpay
                    </p>
                    <p className="text-xs text-[#4D594B]">
                      Reference: <strong>{orderState.bookingReference}</strong> •{" "}
                      {formatFixedPrice(
                        orderState.amountMinor,
                        orderState.currency as typeof market.currency
                      )}{" "}
                      {orderState.currency}
                    </p>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleCreateTrialOrder}
                      className="rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0]"
                    >
                      Re-open Checkout
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#C8A870]/60 bg-[#FFFDF8] p-6 space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#7A5E2A]">
                      Preview Checkout Mode
                    </p>
                    <p className="text-sm text-[#4D594B]">
                      Trial order <code>{orderState.razorpayOrderId}</code>{" "}
                      ready for{" "}
                      <strong>
                        {trialPriceFormatted} {orderState.currency}
                      </strong>
                      .
                    </p>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        verifyTrialPayment({
                          trialBookingId: orderState.trialBookingId,
                          razorpayOrderId: orderState.razorpayOrderId,
                          razorpayPaymentId: `pay_trl_preview_${Date.now()}`,
                          razorpaySignature: "preview_sig",
                          previewMode: true,
                        })
                      }
                      className="rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                    >
                      {submitting
                        ? "Verifying..."
                        : "Simulate Verified Trial Payment"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 4: Confirmed */}
            {step === 4 && confirmed && selectedSlot && (
              <div className="py-4 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#547C50]/15 text-[#2E5228]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h4 className="font-display text-3xl font-semibold text-[#2E5228]">
                  60-Minute Introductory Session Confirmed!
                </h4>
                <p className="text-sm text-[#4D594B] max-w-md mx-auto">
                  Your slot has been reserved and payment verified. Your{" "}
                  <strong>{trialPriceFormatted}</strong> trial fee will be
                  credited automatically if you enrol in the 20-Hour Programme
                  within {trialConfig.creditWindowDays} calendar days.
                </p>
                <div className="rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] p-4 text-left text-xs space-y-2">
                  <p className="flex justify-between">
                    <span className="text-[#4D594B]">Booking Reference</span>
                    <strong className="text-[#2E5228]">
                      {confirmed.bookingReference}
                    </strong>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#4D594B]">Payment ID</span>
                    <code>{confirmed.razorpayPaymentId}</code>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#4D594B]">Your Time</span>
                    <span>
                      {selectedSlot.clientDateDisplay},{" "}
                      {selectedSlot.clientTimeDisplay}
                    </span>
                  </p>
                  <p className="flex justify-between">
                    <span className="text-[#4D594B]">IST Time</span>
                    <span>{selectedSlot.istDisplay}</span>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between border-t border-[#547C50]/15 bg-[#F6EFE2] px-6 py-4">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#547C50]/30 px-4 py-2 text-xs font-semibold text-[#2E5228]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Change Slot</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#4D594B]">
                <Sparkles className="h-3.5 w-3.5 text-[#547C50]" />
                <span>Razorpay Verified Booking</span>
              </span>
            )}

            {step === 1 && (
              <button
                type="button"
                disabled={!selectedSlot}
                onClick={() => {
                  setErrorMsg(null);
                  setStep(2);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228] disabled:opacity-50"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleCreateTrialOrder}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228] disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Calendar className="h-4 w-4" />
                )}
                <span>Pay {trialPriceFormatted} &amp; Confirm</span>
              </button>
            )}

            {step === 4 && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#547C50] px-7 py-2.5 text-sm font-semibold text-[#FCF8F0]"
              >
                Done
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
