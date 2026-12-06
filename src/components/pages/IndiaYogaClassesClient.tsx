"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  formatFixedPrice,
  type IndiaGroupBatchConfig,
} from "@/lib/pricing-config";

export function IndiaYogaClassesClient({
  batches,
}: {
  batches: IndiaGroupBatchConfig[];
}) {
  const activeBatches = batches.filter((b) => b.isActive);
  const [selectedBatchId, setSelectedBatchId] = useState(
    activeBatches[0]?.id ?? ""
  );
  const [deliveryMode, setDeliveryMode] = useState<"OFFLINE" | "ONLINE">(
    "OFFLINE"
  );
  const [durationMonths, setDurationMonths] = useState<1 | 3>(3);
  const [participantGender, setParticipantGender] = useState<
    "FEMALE" | "MALE" | "OTHER"
  >("FEMALE");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Ahmedabad");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orderState, setOrderState] = useState<{
    mode: "live" | "preview";
    registrationId: string;
    registrationRef: string;
    razorpayOrderId: string;
    amountMinor: number;
    keyId: string | null;
    batchTitle: string;
  } | null>(null);
  const [confirmed, setConfirmed] = useState<{
    registrationRef: string;
    paymentId: string;
  } | null>(null);

  const selectedBatch =
    activeBatches.find((b) => b.id === selectedBatchId) ?? activeBatches[0];

  const isFemaleOnlyMismatch =
    selectedBatch?.genderRestriction === "FEMALE_ONLY" &&
    participantGender !== "FEMALE";

  const isOnlineOneMonthBlocked =
    deliveryMode === "ONLINE" &&
    durationMonths === 1 &&
    !selectedBatch?.onlineOneMonthAvailable;

  const currentFeeInrMinor = selectedBatch
    ? deliveryMode === "OFFLINE"
      ? durationMonths === 1
        ? selectedBatch.offlineOneMonthInrMinor
        : selectedBatch.offlineThreeMonthsInrMinor
      : selectedBatch.onlineThreeMonthsInrMinor
    : 0;

  const handleModeChange = (mode: "OFFLINE" | "ONLINE") => {
    setDeliveryMode(mode);
    if (
      mode === "ONLINE" &&
      durationMonths === 1 &&
      !selectedBatch?.onlineOneMonthAvailable
    ) {
      setDurationMonths(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch) return;
    if (isFemaleOnlyMismatch) {
      setErrorMsg(
        "The 11:00 AM – 12:00 PM IST batch is exclusively for female participants. Please choose the 7:00 AM – 8:00 AM IST Unisex batch."
      );
      return;
    }
    if (isOnlineOneMonthBlocked) {
      setErrorMsg(
        "One-month membership is not available for Online classes. Please choose the 3-month Online membership (₹1,800) or Offline 1-month (₹800)."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/group-yoga/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "INDIA",
          marketCode: "INDIA",
          batchId: selectedBatch.id,
          deliveryMode,
          durationMonths,
          participantGender,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          city: city.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to complete registration.");
        setSubmitting(false);
        return;
      }

      setOrderState(data);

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
            currency: "INR",
            name: "Yoga with Suddha — India Group Yoga",
            description: data.batchTitle,
            order_id: data.razorpayOrderId,
            prefill: {
              name: fullName.trim(),
              email: email.trim(),
              contact: phone.trim(),
            },
            theme: { color: "#547C50" },
            handler: async (resp) => {
              await verifyPayment({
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
      setErrorMsg("Network error submitting registration.");
    } finally {
      setSubmitting(false);
    }
  };

  const verifyPayment = async (payload: {
    registrationId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    previewMode: boolean;
  }) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/group-yoga/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.verified) {
        setErrorMsg(data.error || "Payment verification failed.");
        return;
      }
      setConfirmed({
        registrationRef: data.registrationRef,
        paymentId: data.razorpayPaymentId,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FCF8F0] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>India Group Yoga • INR Pricing</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1F291E] sm:text-5xl">
            India Online &amp; Studio Group Yoga Classes
          </h1>
          <p className="mt-3 text-base text-[#4D594B] sm:text-lg">
            Daily 60-minute guided yoga and pranayama batches in Indian Standard
            Time—with clear unisex and women-only batch options.
          </p>
        </div>

        {/* Batch Cards */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
          {activeBatches.map((batch) => {
            const active = selectedBatch?.id === batch.id;
            return (
              <div
                key={batch.id}
                onClick={() => setSelectedBatchId(batch.id)}
                className={`cursor-pointer rounded-[2rem] border p-7 transition-all ${
                  active
                    ? "border-[#547C50] bg-[#FFFDF8] ring-2 ring-[#547C50]/25 shadow-lg"
                    : "border-[#547C50]/18 bg-[#FFFDF8] hover:border-[#547C50]/45"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6EFE2] px-3.5 py-1 text-xs font-semibold text-[#2E5228]">
                    <Clock className="h-3.5 w-3.5 text-[#547C50]" />
                    <span>{batch.timeIst}</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      batch.genderRestriction === "FEMALE_ONLY"
                        ? "bg-[#EAD9BA]/55 text-[#5E4416]"
                        : "bg-[#547C50]/12 text-[#2E5228]"
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>
                      {batch.genderRestriction === "FEMALE_ONLY"
                        ? "Female Participants Only"
                        : "Unisex Batch"}
                    </span>
                  </span>
                </div>

                <h2 className="font-display mt-4 text-2xl font-semibold text-[#1F291E]">
                  {batch.title}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#4D594B]">
                  <MapPin className="h-3.5 w-3.5 text-[#547C50]" />
                  <span>{batch.locationLabel}</span>
                </p>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#547C50]/15 bg-[#FCF8F0] p-4">
                    <p className="text-xs font-semibold uppercase text-[#547C50]">
                      Offline Studio
                    </p>
                    <p className="mt-2 text-sm text-[#1F291E]">
                      1 Month:{" "}
                      <strong className="text-[#2E5228]">
                        {formatFixedPrice(batch.offlineOneMonthInrMinor, "INR")}
                      </strong>
                    </p>
                    <p className="mt-1 text-sm text-[#1F291E]">
                      3 Months:{" "}
                      <strong className="text-[#2E5228]">
                        {formatFixedPrice(batch.offlineThreeMonthsInrMinor, "INR")}
                      </strong>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#547C50]/15 bg-[#FCF8F0] p-4">
                    <p className="text-xs font-semibold uppercase text-[#547C50]">
                      Online Live Zoom
                    </p>
                    <p className="mt-2 text-xs text-[#4D594B]">
                      {batch.onlineOneMonthAvailable
                        ? `1 Month: ${formatFixedPrice(
                            batch.onlineOneMonthInrMinor ?? 0,
                            "INR"
                          )}`
                        : "1 Month: Not available online"}
                    </p>
                    <p className="mt-1 text-sm text-[#1F291E]">
                      3 Months:{" "}
                      <strong className="text-[#2E5228]">
                        {formatFixedPrice(batch.onlineThreeMonthsInrMinor, "INR")}
                      </strong>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Registration & Enrolment Form */}
        <section className="mt-12 rounded-[2rem] border border-[#547C50]/25 bg-[#FFFDF8] p-7 shadow-xl sm:p-10">
          <h2 className="font-display text-3xl font-semibold text-[#1F291E]">
            Register for India Group Yoga
          </h2>

          {confirmed ? (
            <div className="mt-6 rounded-2xl border border-[#547C50]/25 bg-[#F6EFE2] p-6 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#2E5228]" />
              <p className="font-display text-2xl font-semibold text-[#2E5228]">
                Registration Confirmed!
              </p>
              <p className="text-sm text-[#4D594B]">
                Reference: <strong>{confirmed.registrationRef}</strong> •
                Payment ID: <code>{confirmed.paymentId}</code>
              </p>
            </div>
          ) : orderState && orderState.mode === "preview" ? (
            <div className="mt-6 space-y-3 rounded-2xl border border-[#C8A870] bg-[#FCF8F0] p-6">
              <p className="text-xs font-semibold uppercase text-[#7A5E2A]">
                Preview Checkout Mode
              </p>
              <p className="text-sm text-[#4D594B]">
                Order <code>{orderState.razorpayOrderId}</code> ready for{" "}
                <strong>
                  {formatFixedPrice(orderState.amountMinor, "INR")}
                </strong>
                .
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  verifyPayment({
                    registrationId: orderState.registrationId,
                    razorpayOrderId: orderState.razorpayOrderId,
                    razorpayPaymentId: `pay_india_${orderState.registrationRef}`,
                    razorpaySignature: "preview",
                    previewMode: true,
                  });
                }}
                className="rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0]"
              >
                Simulate Verified INR Payment
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {isFemaleOnlyMismatch && (
                <div className="flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    The 11:00 AM – 12:00 PM IST batch is reserved exclusively for
                    female participants. Please choose the 7:00 AM – 8:00 AM IST
                    Unisex batch.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Batch Timing
                  </label>
                  <select
                    value={selectedBatchId}
                    onChange={(e) => setSelectedBatchId(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  >
                    {activeBatches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.timeIst} (
                        {b.genderRestriction === "FEMALE_ONLY"
                          ? "Female Only"
                          : "Unisex"}
                        )
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Mode
                  </label>
                  <select
                    value={deliveryMode}
                    onChange={(e) =>
                      handleModeChange(e.target.value as "OFFLINE" | "ONLINE")
                    }
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  >
                    <option value="OFFLINE">Offline Studio</option>
                    <option value="ONLINE">Online Live Zoom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Membership Duration
                  </label>
                  <select
                    value={durationMonths}
                    onChange={(e) =>
                      setDurationMonths(Number(e.target.value) as 1 | 3)
                    }
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  >
                    <option
                      value={1}
                      disabled={
                        deliveryMode === "ONLINE" &&
                        !selectedBatch?.onlineOneMonthAvailable
                      }
                    >
                      1 Month{" "}
                      {deliveryMode === "ONLINE" &&
                      !selectedBatch?.onlineOneMonthAvailable
                        ? "(Unavailable Online)"
                        : `(${formatFixedPrice(
                            selectedBatch?.offlineOneMonthInrMinor ?? 80000,
                            "INR"
                          )})`}
                    </option>
                    <option value={3}>
                      3 Months (
                      {formatFixedPrice(
                        deliveryMode === "OFFLINE"
                          ? selectedBatch?.offlineThreeMonthsInrMinor ?? 180000
                          : selectedBatch?.onlineThreeMonthsInrMinor ?? 180000,
                        "INR"
                      )}
                      )
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Participant Gender *
                  </label>
                  <select
                    value={participantGender}
                    onChange={(e) =>
                      setParticipantGender(
                        e.target.value as "FEMALE" | "MALE" | "OTHER"
                      )
                    }
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  >
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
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
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    WhatsApp / Mobile *
                  </label>
                  <input
                    required
                    type="tel"
                    placeholder="+91 ..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#4D594B] mb-1">
                    City *
                  </label>
                  <input
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#547C50]/12 pt-5">
                <div className="flex items-center gap-2 text-xs text-[#4D594B]">
                  <ShieldCheck className="h-4 w-4 text-[#547C50]" />
                  <span>
                    Total:{" "}
                    <strong className="text-base text-[#2E5228]">
                      {formatFixedPrice(currentFeeInrMinor, "INR")}
                    </strong>
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={
                    submitting || isFemaleOnlyMismatch || isOnlineOneMonthBlocked
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-8 py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228] disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    Proceed &amp; Pay{" "}
                    {formatFixedPrice(currentFeeInrMinor, "INR")}
                  </span>
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
