"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  Globe,
  Loader2,
  ShieldCheck,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { ProgramItem } from "@/data/site-content";
import {
  COUNTRY_OPTIONS,
  CURRENCIES,
  formatMinorCurrency,
  PRIMARY_CURRENCIES,
  type SupportedCurrency,
} from "@/lib/currencies";

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  theme: {
    color: string;
  };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => {
      open: () => void;
      on: (
        event: string,
        callback: (err: { error?: { description?: string } }) => void
      ) => void;
    };
  }
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  programs: ProgramItem[];
  initialProgramSlug?: string;
  currency: SupportedCurrency;
  onCurrencyChange: (currency: SupportedCurrency) => void;
}

type Step = 1 | 2 | 3 | 4 | 5;

const TIME_WINDOWS = [
  "Early Morning (6:00 AM – 8:30 AM local time)",
  "Late Morning (9:00 AM – 11:30 AM local time)",
  "Afternoon (12:00 PM – 4:00 PM local time)",
  "Evening (5:30 PM – 8:30 PM local time)",
  "Flexible — Suggest Best Available Slot",
];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function detectInitialLocale(): {
  country: string;
  whatsappCode: string;
  timezone: string;
} {
  const fallback = {
    country: "United States",
    whatsappCode: "+1",
    timezone: "America/New_York",
  };
  if (typeof window === "undefined") return fallback;
  try {
    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!detectedTz) return fallback;
    if (detectedTz.startsWith("Europe/London")) {
      return { country: "United Kingdom", whatsappCode: "+44", timezone: detectedTz };
    }
    if (detectedTz.startsWith("Australia/")) {
      return { country: "Australia", whatsappCode: "+61", timezone: detectedTz };
    }
    if (detectedTz === "Asia/Dubai") {
      return {
        country: "United Arab Emirates",
        whatsappCode: "+971",
        timezone: detectedTz,
      };
    }
    if (detectedTz === "Asia/Kolkata") {
      return { country: "India", whatsappCode: "+91", timezone: detectedTz };
    }
    return { ...fallback, timezone: detectedTz };
  } catch {
    return fallback;
  }
}

export function BookingModal({
  isOpen,
  onClose,
  programs,
  initialProgramSlug,
  currency,
  onCurrencyChange,
}: BookingModalProps) {
  const [initialLocale] = useState(detectInitialLocale);
  const [step, setStep] = useState<Step>(1);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialProgramSlug || programs[0]?.slug || ""
  );

  // Customer fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(initialLocale.country);
  const [whatsappCode, setWhatsappCode] = useState(initialLocale.whatsappCode);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [clientTimezone, setClientTimezone] = useState(initialLocale.timezone);
  const [preferredTime, setPreferredTime] = useState(TIME_WINDOWS[0]);
  const [preferredStartDate, setPreferredStartDate] = useState("");
  const [message, setMessage] = useState("");

  // Payment / API state
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderInfo, setOrderInfo] = useState<{
    mode: "live" | "preview";
    persistedToDatabase: boolean;
    bookingId: string;
    bookingReference: string;
    razorpayOrderId: string;
    amountMinor: number;
    currency: SupportedCurrency;
    keyId: string | null;
  } | null>(null);

  const [confirmation, setConfirmation] = useState<{
    bookingReference: string;
    razorpayPaymentId: string;
    verifiedAt: string;
    persistedToDatabase: boolean;
  } | null>(null);

  const selectedProgram = useMemo(
    () => programs.find((p) => p.slug === selectedSlug) ?? programs[0],
    [programs, selectedSlug]
  );

  const priceMinor = selectedProgram?.pricesMinor[currency] ?? 0;
  const formattedPrice = formatMinorCurrency(priceMinor, currency);

  const handleCountryChange = (newCountry: string) => {
    setCountry(newCountry);
    const found = COUNTRY_OPTIONS.find((c) => c.name === newCountry);
    if (found) {
      setWhatsappCode(found.dialCode === "+" ? "+" : found.dialCode);
      if (found.sampleTimezones[0]) {
        setClientTimezone(found.sampleTimezones[0]);
      }
    }
  };

  const resetAndClose = () => {
    setStep(1);
    setOrderInfo(null);
    setConfirmation(null);
    setErrorMsg(null);
    setSubmitting(false);
    onClose();
  };

  const validateStep2 = (): boolean => {
    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return false;
    }
    if (!/^\+\d{1,4}$/.test(whatsappCode.trim())) {
      setErrorMsg("Please enter a valid WhatsApp country code (e.g., +1, +44, +61).");
      return false;
    }
    if (!/^[0-9\s\-()]{6,20}$/.test(whatsappNumber.trim())) {
      setErrorMsg("Please enter a valid WhatsApp number.");
      return false;
    }
    setErrorMsg(null);
    return true;
  };

  const handleCreateOrderAndProceed = async () => {
    if (!selectedProgram) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/bookings/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programSlug: selectedProgram.slug,
          currency,
          fullName: fullName.trim(),
          email: email.trim(),
          country,
          whatsappCode: whatsappCode.trim(),
          whatsappNumber: whatsappNumber.trim(),
          preferredTime,
          clientTimezone: clientTimezone.trim() || "UTC",
          preferredStartDate: preferredStartDate || undefined,
          message: message.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to create booking order.");
        setSubmitting(false);
        return;
      }

      setOrderInfo(data);
      setStep(4);

      if (data.mode === "live" && data.keyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          setErrorMsg(
            "Unable to load Razorpay Checkout script. Please check your internet connection."
          );
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amountMinor,
          currency: data.currency,
          name: "Yoga with Suddha",
          description: data.programName,
          order_id: data.razorpayOrderId,
          prefill: {
            name: fullName.trim(),
            email: email.trim(),
            contact: `${whatsappCode.trim()}${whatsappNumber.replace(/\D/g, "")}`,
          },
          theme: {
            color: "#547C50",
          },
          handler: async (response) => {
            await verifyPaymentOnServer({
              bookingId: data.bookingId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              previewMode: false,
            });
          },
          modal: {
            ondismiss: async () => {
              await reportPaymentFailure(
                data.bookingId,
                data.razorpayOrderId,
                "Checkout window closed before completing payment"
              );
              setErrorMsg(
                "Payment was not completed. Your booking remains pending—you can retry checkout anytime."
              );
              setSubmitting(false);
            },
          },
        });

        rzp.on("payment.failed", async (err) => {
          const reason =
            err?.error?.description || "Payment declined by card issuer";
          await reportPaymentFailure(
            data.bookingId,
            data.razorpayOrderId,
            reason
          );
          setErrorMsg(`Payment failed: ${reason}`);
          setSubmitting(false);
        });

        rzp.open();
      } else {
        setSubmitting(false);
      }
    } catch {
      setErrorMsg("Network error while creating booking. Please try again.");
      setSubmitting(false);
    }
  };

  const verifyPaymentOnServer = async (payload: {
    bookingId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    previewMode: boolean;
  }) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/bookings/verify-payment", {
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

      setConfirmation({
        bookingReference: data.bookingReference,
        razorpayPaymentId: data.razorpayPaymentId,
        verifiedAt: data.verifiedAt,
        persistedToDatabase: Boolean(data.persistedToDatabase),
      });
      setStep(5);
    } catch {
      setErrorMsg("Unable to verify payment with the server.");
    } finally {
      setSubmitting(false);
    }
  };

  const reportPaymentFailure = async (
    bookingId: string,
    razorpayOrderId: string,
    reason: string
  ) => {
    try {
      await fetch("/api/bookings/payment-failed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, razorpayOrderId, reason }),
      });
    } catch {
      // Non-blocking audit log
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Book a Yoga Session"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3B1A]/65 p-3 backdrop-blur-sm sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25 }}
          className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-[#547C50]/25 bg-[#FCF8F0] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#547C50]/15 bg-[#F6EFE2] px-6 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                Step {step} of 5 • Yoga with Suddha
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1F291E]">
                {step === 1 && "Select Your Program"}
                {step === 2 && "Your Personal Details"}
                {step === 3 && "Review Your Booking"}
                {step === 4 && "Razorpay Secure Checkout"}
                {step === 5 && "Booking Confirmed"}
              </h3>
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close booking modal"
              className="rounded-full p-2 text-[#4D594B] transition-colors hover:bg-[#FCF8F0] hover:text-[#1F291E]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full bg-[#EFE4D1]">
            <div
              className="h-full bg-[#547C50] transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
            {errorMsg && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* STEP 1: Select Program & Currency */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-2">
                    Preferred Currency
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PRIMARY_CURRENCIES.map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onCurrencyChange(code)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                          currency === code
                            ? "border-[#547C50] bg-[#547C50] text-[#FCF8F0]"
                            : "border-[#547C50]/20 bg-[#FFFDF8] text-[#4D594B] hover:border-[#547C50]/50"
                        }`}
                      >
                        {CURRENCIES[code].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B]">
                    Choose a Program
                  </label>
                  {programs.map((program) => {
                    const active = selectedProgram?.slug === program.slug;
                    const price = formatMinorCurrency(
                      program.pricesMinor[currency],
                      currency
                    );
                    return (
                      <button
                        key={program.slug}
                        type="button"
                        onClick={() => setSelectedSlug(program.slug)}
                        className={`flex w-full items-start justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? "border-[#547C50] bg-[#FFFDF8] ring-2 ring-[#547C50]/25"
                            : "border-[#547C50]/18 bg-[#FFFDF8]/70 hover:border-[#547C50]/45"
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-[#1F291E]">
                            {program.name}
                          </p>
                          <p className="mt-1 text-xs text-[#4D594B]">
                            {program.durationLabel} • {program.scheduleInfo}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-display text-2xl font-semibold text-[#2E5228]">
                            {price}
                          </p>
                          <p className="text-[11px] text-[#4D594B]">
                            {currency}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2: International Customer Details */}
            {step === 2 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    Country *
                  </label>
                  <select
                    value={country}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                  >
                    {COUNTRY_OPTIONS.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    WhatsApp Number (with country code) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={whatsappCode}
                      onChange={(e) => setWhatsappCode(e.target.value)}
                      aria-label="Country dial code"
                      className="w-20 rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-3 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="555 234 5678"
                      className="flex-1 rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    Your Timezone
                  </label>
                  <div className="relative flex items-center">
                    <Globe className="absolute left-3 h-4 w-4 text-[#547C50]" />
                    <input
                      type="text"
                      value={clientTimezone}
                      onChange={(e) => setClientTimezone(e.target.value)}
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] pl-9 pr-3 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    Preferred Session Time (in {clientTimezone}) *
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                  >
                    {TIME_WINDOWS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    Preferred Start Date (Optional)
                  </label>
                  <div className="relative flex items-center">
                    <Calendar className="absolute left-3 h-4 w-4 text-[#547C50] pointer-events-none" />
                    <input
                      type="date"
                      value={preferredStartDate}
                      onChange={(e) => setPreferredStartDate(e.target.value)}
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] pl-9 pr-3 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1.5">
                    Wellness Goals or Mobility Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your experience level, wellness goals, or any posture considerations..."
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#1F291E] focus:border-[#547C50] focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 3: Review Booking Summary */}
            {step === 3 && selectedProgram && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] p-5 space-y-3 text-sm">
                  <div className="flex justify-between border-b border-[#547C50]/12 pb-3">
                    <span className="text-[#4D594B]">Selected Program</span>
                    <span className="font-semibold text-[#1F291E] text-right">
                      {selectedProgram.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Participant</span>
                    <span className="font-medium text-[#1F291E]">{fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Email</span>
                    <span className="font-medium text-[#1F291E]">{email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Country &amp; WhatsApp</span>
                    <span className="font-medium text-[#1F291E]">
                      {country} ({whatsappCode} {whatsappNumber})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Preferred Time</span>
                    <span className="font-medium text-[#1F291E] text-right">
                      {preferredTime}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Timezone</span>
                    <span className="font-medium text-[#1F291E]">
                      {clientTimezone}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#547C50]/12 pt-3 items-baseline">
                    <span className="font-semibold text-[#1F291E]">
                      Total Payable
                    </span>
                    <span className="font-display text-3xl font-semibold text-[#2E5228]">
                      {formattedPrice}{" "}
                      <span className="text-xs font-sans font-normal text-[#4D594B]">
                        {currency}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-2xl bg-[#F6EFE2] px-4 py-3 text-xs text-[#4D594B]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#547C50]" />
                  <span>
                    Payments are securely processed through Razorpay and verified
                    server-side before confirming your booking.{" "}
                    {CURRENCIES[currency].razorpayEnabledNote}
                  </span>
                </div>
              </div>
            )}

            {/* STEP 4: Razorpay Checkout / Preview Mode Handler */}
            {step === 4 && orderInfo && (
              <div className="space-y-5 text-center py-2">
                {orderInfo.mode === "live" ? (
                  <div className="space-y-3">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#547C50]/12 text-[#2E5228]">
                      <CreditCard className="h-7 w-7" />
                    </div>
                    <h4 className="font-display text-2xl font-semibold text-[#1F291E]">
                      Complete Payment in Razorpay
                    </h4>
                    <p className="text-sm text-[#4D594B]">
                      Booking Reference:{" "}
                      <strong className="text-[#2E5228]">
                        {orderInfo.bookingReference}
                      </strong>
                    </p>
                    <p className="text-xs text-[#4D594B]">
                      If the Razorpay checkout window did not open or was
                      closed, click below to retry.
                    </p>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleCreateOrderAndProceed}
                      className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228] disabled:opacity-60"
                    >
                      {submitting && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      )}
                      <span>Open Razorpay Checkout</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 rounded-2xl border border-[#C8A870]/60 bg-[#FFFDF8] p-6 text-left">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#7A5E2A]">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Preview Checkout Mode (Razorpay Keys Pending)</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#4D594B]">
                      Order{" "}
                      <code className="rounded bg-[#F6EFE2] px-1.5 py-0.5 text-xs text-[#2E5228]">
                        {orderInfo.razorpayOrderId}
                      </code>{" "}
                      was created for{" "}
                      <strong>
                        {formatMinorCurrency(
                          orderInfo.amountMinor,
                          orderInfo.currency
                        )}{" "}
                        {orderInfo.currency}
                      </strong>
                      . Once you add{" "}
                      <code className="text-xs">RAZORPAY_KEY_ID</code> and{" "}
                      <code className="text-xs">RAZORPAY_KEY_SECRET</code> in{" "}
                      <code className="text-xs">.env</code>, live Razorpay
                      Checkout will launch here automatically.
                    </p>
                    <div className="flex flex-col gap-2.5 sm:flex-row pt-2">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() =>
                          verifyPaymentOnServer({
                            bookingId: orderInfo.bookingId,
                            razorpayOrderId: orderInfo.razorpayOrderId,
                            razorpayPaymentId: `pay_preview_${Date.now()}`,
                            razorpaySignature: "preview_verified_signature",
                            previewMode: true,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#547C50] px-5 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228] disabled:opacity-60"
                      >
                        {submitting && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        <span>Simulate Verified Payment</span>
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={async () => {
                          await reportPaymentFailure(
                            orderInfo.bookingId,
                            orderInfo.razorpayOrderId,
                            "Simulated payment cancellation"
                          );
                          setErrorMsg(
                            "Simulated payment failure recorded cleanly. You may retry below."
                          );
                        }}
                        className="rounded-full border border-[#547C50]/35 px-5 py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                      >
                        Test Failure Handling
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 5: Confirmation */}
            {step === 5 && confirmation && selectedProgram && (
              <div className="space-y-5 text-center py-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#547C50]/15 text-[#2E5228]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <div>
                  <h4 className="font-display text-3xl font-semibold text-[#2E5228]">
                    Namaste, {fullName}!
                  </h4>
                  <p className="mt-2 text-sm text-[#4D594B]">
                    Your yoga coaching booking is confirmed. Suddha will reach
                    out via WhatsApp and email with your live session link.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] p-5 text-left text-sm space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Booking Reference</span>
                    <span className="font-semibold text-[#2E5228]">
                      {confirmation.bookingReference}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Transaction ID</span>
                    <span className="font-mono text-xs text-[#1F291E]">
                      {confirmation.razorpayPaymentId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Program</span>
                    <span className="font-medium text-[#1F291E]">
                      {selectedProgram.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Amount Paid</span>
                    <span className="font-semibold text-[#1F291E]">
                      {formattedPrice} {currency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#4D594B]">Session Window</span>
                    <span className="font-medium text-[#1F291E] text-right">
                      {preferredTime} ({clientTimezone})
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between border-t border-[#547C50]/15 bg-[#F6EFE2] px-6 py-4">
            {step > 1 && step < 4 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as Step)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#547C50]/30 px-4 py-2 text-sm font-medium text-[#2E5228] hover:bg-[#FCF8F0]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
            )}
            {step === 1 && <span />}

            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={() => {
                  if (validateStep2()) setStep(3);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
              >
                <span>Review Booking</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleCreateOrderAndProceed}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0] shadow-md hover:bg-[#2E5228] disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Proceed to Razorpay Checkout</span>
              </button>
            )}

            {step === 4 && (
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#547C50]/30 px-4 py-2 text-sm font-medium text-[#2E5228] hover:bg-[#FCF8F0]"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Edit Details</span>
              </button>
            )}

            {step === 5 && (
              <button
                type="button"
                onClick={resetAndClose}
                className="ml-auto rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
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
