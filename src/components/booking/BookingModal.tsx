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
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  formatFixedPrice,
  MARKET_COUNTRIES,
  MARKET_COUNTRY_LIST,
  type MarketCountryCode,
  type PrivateCoachingConfig,
} from "@/lib/pricing-config";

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
  initialMarket: MarketCountryCode;
  privateConfig: PrivateCoachingConfig;
}

type Step = 1 | 2 | 3 | 4 | 5;

const TIME_WINDOWS = [
  "Early Morning (6:00 AM – 8:30 AM local time)",
  "Late Morning (9:00 AM – 11:30 AM local time)",
  "Afternoon (12:00 PM – 4:00 PM local time)",
  "Evening (5:30 PM – 8:30 PM local time)",
  "Flexible — Coordinate after enrolment",
];

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function BookingModal({
  isOpen,
  onClose,
  initialMarket,
  privateConfig,
}: BookingModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [marketCode, setMarketCode] = useState<MarketCountryCode>(initialMarket);
  const market = MARKET_COUNTRIES[marketCode];

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappCode, setWhatsappCode] = useState(market.dialCode);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [clientTimezone, setClientTimezone] = useState(() => {
    if (typeof window === "undefined") return market.defaultTimezone;
    try {
      return (
        Intl.DateTimeFormat().resolvedOptions().timeZone ||
        market.defaultTimezone
      );
    } catch {
      return market.defaultTimezone;
    }
  });
  const [preferredTime, setPreferredTime] = useState(TIME_WINDOWS[0]);
  const [preferredStartDate, setPreferredStartDate] = useState("");
  const [message, setMessage] = useState("");

  // Live 7-day trial credit lookup
  const [creditInfo, setCreditInfo] = useState<{
    eligibleForCredit: boolean;
    creditAmountMinor: number;
    trialReference?: string;
    creditExpiresAt?: string;
  }>({ eligibleForCredit: false, creditAmountMinor: 0 });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderInfo, setOrderInfo] = useState<{
    mode: "live" | "preview";
    bookingId: string;
    bookingReference: string;
    razorpayOrderId: string;
    originalAmountMinor: number;
    trialCreditMinor: number;
    amountMinor: number;
    currency: string;
    programName: string;
    keyId: string | null;
  } | null>(null);

  const [confirmation, setConfirmation] = useState<{
    bookingReference: string;
    razorpayPaymentId: string;
  } | null>(null);

  useEffect(() => {
    const cleanEmail = email.trim();
    if (!cleanEmail.includes("@")) {
      return;
    }
    const timer = setTimeout(() => {
      fetch(
        `/api/trial-bookings/credit-check?email=${encodeURIComponent(
          cleanEmail
        )}&market=${marketCode}`
      )
        .then((r) => r.json())
        .then((data) => {
          setCreditInfo({
            eligibleForCredit: Boolean(data.eligibleForCredit),
            creditAmountMinor: Number(data.creditAmountMinor || 0),
            trialReference: data.trialReference,
            creditExpiresAt: data.creditExpiresAt,
          });
        })
        .catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [email, marketCode]);

  if (!isOpen) return null;

  const basePriceMinor = privateConfig.pricesMinor[marketCode];
  const appliedCreditMinor = creditInfo.eligibleForCredit
    ? creditInfo.creditAmountMinor
    : 0;
  const finalPriceMinor = Math.max(100, basePriceMinor - appliedCreditMinor);

  const handleMarketChange = (code: MarketCountryCode) => {
    setMarketCode(code);
    const next = MARKET_COUNTRIES[code];
    setWhatsappCode(next.dialCode);
    setClientTimezone(next.defaultTimezone);
  };

  const handleCreateOrderAndProceed = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/bookings/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programSlug: "holistic-wellness-coaching",
          currency: market.currency,
          marketCode,
          fullName: fullName.trim(),
          email: email.trim(),
          country: market.countryName,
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
          setErrorMsg("Unable to load Razorpay Checkout script.");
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
            contact: `${whatsappCode}${whatsappNumber.replace(/\D/g, "")}`,
          },
          theme: { color: "#547C50" },
          handler: async (resp) => {
            await verifyPaymentOnServer({
              bookingId: data.bookingId,
              razorpayOrderId: resp.razorpay_order_id,
              razorpayPaymentId: resp.razorpay_payment_id,
              razorpaySignature: resp.razorpay_signature,
              previewMode: false,
            });
          },
          modal: {
            ondismiss: async () => {
              await fetch("/api/bookings/payment-failed", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  bookingId: data.bookingId,
                  razorpayOrderId: data.razorpayOrderId,
                  reason: "Checkout closed before payment",
                }),
              }).catch(() => {});
              setErrorMsg("Payment was not completed. You may retry below.");
              setSubmitting(false);
            },
          },
        });
        rzp.open();
      } else {
        setSubmitting(false);
      }
    } catch {
      setErrorMsg("Network error creating order.");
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
      });
      setStep(5);
    } catch {
      setErrorMsg("Unable to verify payment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Enrol in 20-Hour Personal Wellness Coaching"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3B1A]/65 p-3 backdrop-blur-sm sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-[#547C50]/25 bg-[#FCF8F0] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#547C50]/15 bg-[#F6EFE2] px-6 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                Step {step} of 5 • {privateConfig.totalSessions} Private Sessions ({privateConfig.weeksDuration} Weeks)
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1F291E]">
                {step === 1 && "Select Your Country"}
                {step === 2 && "Your Personal Details"}
                {step === 3 && "Review Enrolment & Trial Credit"}
                {step === 4 && "Razorpay Checkout"}
                {step === 5 && "Enrolment Confirmed"}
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

            {step === 1 && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#547C50]/18 bg-[#FFFDF8] p-5">
                  <p className="font-semibold text-[#1F291E]">
                    {privateConfig.title}
                  </p>
                  <p className="mt-1 text-xs text-[#4D594B]">
                    {privateConfig.scheduleSummary} • {privateConfig.totalSessions}{" "}
                    individual {privateConfig.sessionDurationMin}-minute online
                    sessions
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-2">
                    Select Your Country (Fixed Introductory Launch Price)
                  </label>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {MARKET_COUNTRY_LIST.map((m) => {
                      const active = marketCode === m.code;
                      const amt = privateConfig.pricesMinor[m.code];
                      return (
                        <button
                          key={m.code}
                          type="button"
                          onClick={() => handleMarketChange(m.code)}
                          className={`flex items-center justify-between rounded-2xl border p-4 text-left ${
                            active
                              ? "border-[#547C50] bg-[#FFFDF8] ring-2 ring-[#547C50]/25"
                              : "border-[#547C50]/18 bg-[#FFFDF8]/70 hover:border-[#547C50]/45"
                          }`}
                        >
                          <div>
                            <p className="font-semibold text-[#1F291E]">
                              {m.label}
                            </p>
                            <p className="text-[11px] text-[#4D594B]">
                              {m.currency}
                            </p>
                          </div>
                          <p className="font-display text-2xl font-semibold text-[#2E5228]">
                            {formatFixedPrice(amt, m.currency)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Email Address * (Used to check 7-day Trial Fee Credit)
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter the email used for your trial session, if applicable"
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                  />
                  {creditInfo.eligibleForCredit && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#2E5228]">
                      <Sparkles className="h-3.5 w-3.5 text-[#547C50]" />
                      <span>
                        Trial credit verified ({creditInfo.trialReference}):{" "}
                        {formatFixedPrice(
                          creditInfo.creditAmountMinor,
                          market.currency
                        )}{" "}
                        will be deducted automatically!
                      </span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    WhatsApp Number *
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
                      className="flex-1 rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Your Timezone
                  </label>
                  <div className="relative flex items-center">
                    <Globe className="absolute left-3 h-4 w-4 text-[#547C50]" />
                    <input
                      value={clientTimezone}
                      onChange={(e) => setClientTimezone(e.target.value)}
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] pl-9 pr-3 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Preferred Session Window
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-3 py-2.5 text-sm"
                  >
                    {TIME_WINDOWS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Preferred Start Date (Mon–Fri)
                  </label>
                  <div className="relative flex items-center">
                    <Calendar className="absolute left-3 h-4 w-4 text-[#547C50] pointer-events-none" />
                    <input
                      type="date"
                      value={preferredStartDate}
                      onChange={(e) => setPreferredStartDate(e.target.value)}
                      className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] pl-9 pr-3 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Wellness Goals (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FFFDF8] px-4 py-2.5 text-sm"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] p-5 text-sm space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-[#4D594B]">Programme</span>
                  <strong className="text-[#1F291E]">
                    {privateConfig.title}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4D594B]">Structure</span>
                  <span>
                    {privateConfig.totalSessions} ×{" "}
                    {privateConfig.sessionDurationMin} min ({privateConfig.weeksDuration} weeks, Mon–Fri)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4D594B]">Launch Fee ({market.currency})</span>
                  <span>{formatFixedPrice(basePriceMinor, market.currency)}</span>
                </div>
                {appliedCreditMinor > 0 && (
                  <div className="flex justify-between font-semibold text-[#2E5228]">
                    <span>7-Day Trial Fee Credit ({creditInfo.trialReference})</span>
                    <span>
                      -{formatFixedPrice(appliedCreditMinor, market.currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#547C50]/15 pt-3 items-baseline">
                  <strong>Net Payable</strong>
                  <span className="font-display text-3xl font-semibold text-[#2E5228]">
                    {formatFixedPrice(finalPriceMinor, market.currency)}{" "}
                    <span className="text-xs font-sans font-normal text-[#4D594B]">
                      {market.currency}
                    </span>
                  </span>
                </div>
              </div>
            )}

            {step === 4 && orderInfo && (
              <div className="space-y-4">
                {orderInfo.mode === "live" ? (
                  <div className="text-center py-4 space-y-3">
                    <CreditCard className="mx-auto h-10 w-10 text-[#547C50]" />
                    <p className="font-display text-2xl font-semibold">
                      Complete Payment via Razorpay
                    </p>
                    <p className="text-xs text-[#4D594B]">
                      Booking Ref: {orderInfo.bookingReference}
                    </p>
                    <button
                      type="button"
                      onClick={handleCreateOrderAndProceed}
                      className="rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0]"
                    >
                      Re-open Razorpay Checkout
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#C8A870]/60 bg-[#FFFDF8] p-6 space-y-4">
                    <p className="text-xs font-semibold uppercase text-[#7A5E2A]">
                      Preview Checkout Mode
                    </p>
                    <p className="text-sm text-[#4D594B]">
                      Order <code>{orderInfo.razorpayOrderId}</code> for{" "}
                      <strong>
                        {formatFixedPrice(
                          orderInfo.amountMinor,
                          market.currency
                        )}{" "}
                        {orderInfo.currency}
                      </strong>
                      .
                    </p>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        verifyPaymentOnServer({
                          bookingId: orderInfo.bookingId,
                          razorpayOrderId: orderInfo.razorpayOrderId,
                          razorpayPaymentId: `pay_20hr_preview_${Date.now()}`,
                          razorpaySignature: "preview_sig",
                          previewMode: true,
                        })
                      }
                      className="rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0]"
                    >
                      {submitting
                        ? "Verifying..."
                        : "Simulate Verified Enrolment Payment"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {step === 5 && confirmation && (
              <div className="py-4 text-center space-y-3">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#2E5228]" />
                <h4 className="font-display text-3xl font-semibold text-[#2E5228]">
                  Welcome to Your 20-Hour Programme!
                </h4>
                <p className="text-sm text-[#4D594B]">
                  Reference: <strong>{confirmation.bookingReference}</strong> •
                  Payment ID: <code>{confirmation.razorpayPaymentId}</code>
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-[#547C50]/15 bg-[#F6EFE2] px-6 py-4">
            {step > 1 && step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as Step)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#547C50]/30 px-4 py-2 text-xs font-semibold text-[#2E5228]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#4D594B]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#547C50]" />
                <span>Server-Verified Payment</span>
              </span>
            )}

            {step === 1 && (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0]"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            {step === 2 && (
              <button
                type="button"
                onClick={() => {
                  if (
                    fullName.trim().length < 2 ||
                    !email.includes("@") ||
                    whatsappNumber.trim().length < 6
                  ) {
                    setErrorMsg(
                      "Please enter your full name, valid email, and WhatsApp number."
                    );
                    return;
                  }
                  setErrorMsg(null);
                  setStep(3);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0]"
              >
                <span>Review</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            {step === 3 && (
              <button
                type="button"
                disabled={submitting}
                onClick={handleCreateOrderAndProceed}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-2.5 text-sm font-semibold text-[#FCF8F0]"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Proceed to Checkout</span>
              </button>
            )}
            {step === 5 && (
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
