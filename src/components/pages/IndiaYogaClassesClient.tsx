"use client";

import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import type {
  MembershipPlanItem,
  YogaBatchItem,
} from "@/data/site-content";
import { formatMinorCurrency } from "@/lib/currencies";

interface IndiaYogaClassesClientProps {
  batches: YogaBatchItem[];
  plans: MembershipPlanItem[];
}

export function IndiaYogaClassesClient({
  batches,
  plans,
}: IndiaYogaClassesClientProps) {
  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id ?? "");
  const [selectedPlanId, setSelectedPlanId] = useState(plans[1]?.id ?? plans[0]?.id ?? "");
  const [preferredMode, setPreferredMode] = useState("Online Live Batch");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Ahmedabad");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registrationOrder, setRegistrationOrder] = useState<{
    mode: "live" | "preview";
    registrationId: string;
    registrationRef: string;
    razorpayOrderId: string;
    amountInrMinor: number;
    keyId: string | null;
    planName: string;
  } | null>(null);
  const [confirmed, setConfirmed] = useState<{
    registrationRef: string;
    paymentId: string;
  } | null>(null);

  const activePlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/india-classes/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
          batchId: selectedBatchId,
          planId: selectedPlanId,
          preferredMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to register. Please check details.");
        setSubmitting(false);
        return;
      }

      setRegistrationOrder(data);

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
            amount: data.amountInrMinor,
            currency: "INR",
            name: "Yoga with Suddha — India Classes",
            description: data.planName,
            order_id: data.razorpayOrderId,
            prefill: {
              name: fullName.trim(),
              email: email.trim(),
              contact: phone.trim(),
            },
            theme: { color: "#547C50" },
            handler: async (resp) => {
              await verifyRegistration({
                registrationId: data.registrationId,
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature,
                previewMode: false,
              });
            },
          });
          rzp.open();
        }
      }
    } catch {
      setErrorMsg("Network error during registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifyRegistration = async (payload: {
    registrationId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    previewMode: boolean;
  }) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/india-classes/verify", {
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
        registrationRef: data.registrationRef,
        paymentId: data.razorpayPaymentId,
      });
    } catch {
      setErrorMsg("Unable to verify payment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FCF8F0] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>India Online &amp; Studio Yoga Classes</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1F291E] sm:text-5xl">
            Daily Group Yoga &amp; Pranayama Batches
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4D594B] sm:text-lg">
            Join consistent online or studio yoga sessions in IST timings
            designed for everyday flexibility, strength, breath awareness and
            calm. Batch schedules and membership fees are dynamically managed
            from the Admin Dashboard.
          </p>
        </div>

        {/* Batches Schedule */}
        <section className="mt-12">
          <h2 className="font-display text-3xl font-semibold text-[#1F291E]">
            Available Batch Timings
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {batches.map((batch) => {
              const selected = selectedBatchId === batch.id;
              return (
                <div
                  key={batch.id}
                  onClick={() => setSelectedBatchId(batch.id)}
                  className={`cursor-pointer rounded-3xl border p-6 transition-all ${
                    selected
                      ? "border-[#547C50] bg-[#FFFDF8] ring-2 ring-[#547C50]/25 shadow-md"
                      : "border-[#547C50]/18 bg-[#FFFDF8] hover:border-[#547C50]/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#F6EFE2] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#2E5228]">
                      {batch.mode}
                    </span>
                    <span className="text-xs font-medium text-[#547C50]">
                      {batch.levelLabel}
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-2xl font-semibold text-[#1F291E]">
                    {batch.title}
                  </h3>
                  <div className="mt-4 space-y-2 text-sm text-[#4D594B]">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#547C50]" />
                      <span>{batch.daysLabel}</span>
                    </p>
                    <p className="flex items-center gap-2 font-semibold text-[#2E5228]">
                      <Clock className="h-4 w-4 text-[#547C50]" />
                      <span>{batch.timeLabel}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#547C50]" />
                      <span>{batch.locationLabel}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Membership Plans */}
        <section className="mt-14">
          <h2 className="font-display text-3xl font-semibold text-[#1F291E]">
            Monthly &amp; Multi-Month Memberships (INR)
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {plans.map((plan) => {
              const selected = selectedPlanId === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`flex flex-col rounded-[2rem] border p-7 transition-all ${
                    selected || plan.isPopular
                      ? "border-[#547C50] bg-[#FFFDF8] shadow-lg ring-1 ring-[#547C50]/30"
                      : "border-[#547C50]/18 bg-[#FFFDF8]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                      {plan.billingLabel}
                    </span>
                    {plan.isPopular && (
                      <span className="rounded-full bg-[#547C50] px-3 py-1 text-[11px] font-semibold text-[#FCF8F0]">
                        Popular Choice
                      </span>
                    )}
                  </div>
                  <h3 className="font-display mt-3 text-2xl font-semibold text-[#1F291E]">
                    {plan.name}
                  </h3>
                  <p className="font-display mt-4 text-4xl font-semibold text-[#2E5228]">
                    {formatMinorCurrency(plan.priceInrMinor, "INR")}
                  </p>
                  <ul className="mt-5 flex-1 space-y-2.5 border-t border-[#547C50]/12 pt-4">
                    {plan.features.map((feat, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-sm text-[#1F291E]"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#547C50]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href="#india-register"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`mt-6 inline-flex w-full items-center justify-center rounded-full py-3 text-sm font-semibold transition-colors ${
                      selected
                        ? "bg-[#547C50] text-[#FCF8F0]"
                        : "border border-[#547C50] text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0]"
                    }`}
                  >
                    {selected ? "Selected Plan — Register Below" : "Choose This Plan"}
                  </a>
                </div>
              );
            })}
          </div>
        </section>

        {/* Registration & Razorpay Checkout */}
        <section
          id="india-register"
          className="mt-16 rounded-[2rem] border border-[#547C50]/25 bg-[#FFFDF8] p-7 shadow-xl sm:p-10"
        >
          <h2 className="font-display text-3xl font-semibold text-[#1F291E]">
            Class Registration &amp; Membership Enrolment
          </h2>
          <p className="mt-1 text-sm text-[#4D594B]">
            Selected Plan:{" "}
            <strong className="text-[#2E5228]">
              {activePlan?.name} (
              {activePlan
                ? formatMinorCurrency(activePlan.priceInrMinor, "INR")
                : ""}
              )
            </strong>
          </p>

          {confirmed ? (
            <div className="mt-6 rounded-2xl border border-[#547C50]/25 bg-[#F6EFE2] p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#2E5228]" />
              <h3 className="font-display text-2xl font-semibold text-[#2E5228]">
                Membership Confirmed!
              </h3>
              <p className="text-sm text-[#4D594B]">
                Registration Reference:{" "}
                <strong className="text-[#2E5228]">
                  {confirmed.registrationRef}
                </strong>{" "}
                • Payment ID: <code>{confirmed.paymentId}</code>
              </p>
            </div>
          ) : registrationOrder && registrationOrder.mode === "preview" ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-[#C8A870]/60 bg-[#FCF8F0] p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7A5E2A]">
                Preview Checkout Mode (Razorpay Keys Pending)
              </p>
              <p className="text-sm text-[#4D594B]">
                Registration{" "}
                <strong>{registrationOrder.registrationRef}</strong> is ready
                for{" "}
                <strong>
                  {formatMinorCurrency(registrationOrder.amountInrMinor, "INR")}
                </strong>
                . Click below to simulate Razorpay payment verification.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() =>
                  verifyRegistration({
                    registrationId: registrationOrder.registrationId,
                    razorpayOrderId: registrationOrder.razorpayOrderId,
                    razorpayPaymentId: `pay_india_preview_${Date.now()}`,
                    razorpaySignature: "preview_sig",
                    previewMode: true,
                  })
                }
                className="rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
              >
                {submitting ? "Verifying..." : "Simulate Verified INR Payment"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                    WhatsApp / Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                    City *
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                    Preferred Batch
                  </label>
                  <select
                    value={selectedBatchId}
                    onChange={(e) => setSelectedBatchId(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} ({b.timeLabel})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                    Attendance Mode
                  </label>
                  <select
                    value={preferredMode}
                    onChange={(e) => setPreferredMode(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  >
                    <option>Online Live Batch</option>
                    <option>Offline Studio Batch</option>
                    <option>Hybrid (Online + Studio)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3">
                <span className="inline-flex items-center gap-2 text-xs text-[#4D594B]">
                  <ShieldCheck className="h-4 w-4 text-[#547C50]" />
                  <span>Secured by Razorpay Server-Verified Checkout</span>
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-8 py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Proceed to Enrol &amp; Pay</span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
