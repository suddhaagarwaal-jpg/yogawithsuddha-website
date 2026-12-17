"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Globe,
  Loader2,
  X,
} from "lucide-react";
import { useState } from "react";
import { COUNTRY_OPTIONS } from "@/lib/currencies";

interface DiscoveryCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultInterest?: string;
}

const CALL_SLOTS = [
  "Morning (8:00 AM – 11:00 AM local time)",
  "Midday (12:00 PM – 3:00 PM local time)",
  "Afternoon (3:30 PM – 6:00 PM local time)",
  "Evening (6:30 PM – 9:00 PM local time)",
  "Flexible — Suggest Earliest Available Slot",
];

const SERVICE_INTERESTS = [
  "Holistic Wellness & Lifestyle Coaching (1-to-1)",
  "Emotional Wellbeing & Mind-Body Support",
  "Personal Growth & Mindset Coaching",
  "Corporate / Institutional Training Enquiry",
  "India Yoga Classes Guidance",
];

function detectLocale() {
  const fallback = {
    country: "United States",
    whatsappCode: "+1",
    timezone: "America/New_York",
  };
  if (typeof window === "undefined") return fallback;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!tz) return fallback;
    if (tz.startsWith("Europe/London")) {
      return { country: "United Kingdom", whatsappCode: "+44", timezone: tz };
    }
    if (tz.startsWith("Australia/")) {
      return { country: "Australia", whatsappCode: "+61", timezone: tz };
    }
    if (tz === "Asia/Dubai") {
      return {
        country: "United Arab Emirates",
        whatsappCode: "+971",
        timezone: tz,
      };
    }
    if (tz === "Asia/Kolkata") {
      return { country: "India", whatsappCode: "+91", timezone: tz };
    }
    return { ...fallback, timezone: tz };
  } catch {
    return fallback;
  }
}

export function DiscoveryCallModal({
  isOpen,
  onClose,
  defaultInterest = SERVICE_INTERESTS[0],
}: DiscoveryCallModalProps) {
  const [locale] = useState(detectLocale);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState(locale.country);
  const [whatsappCode, setWhatsappCode] = useState(locale.whatsappCode);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [timezone, setTimezone] = useState(locale.timezone);
  const [preferredSlot, setPreferredSlot] = useState(CALL_SLOTS[0]);
  const [preferredDate, setPreferredDate] = useState("");
  const [serviceInterest, setServiceInterest] = useState(defaultInterest);
  const [goals, setGoals] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCountryChange = (val: string) => {
    setCountry(val);
    const found = COUNTRY_OPTIONS.find((c) => c.name === val);
    if (found) {
      setWhatsappCode(found.dialCode === "+" ? "+" : found.dialCode);
      if (found.sampleTimezones[0]) {
        setTimezone(found.sampleTimezones[0]);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/discovery-calls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          country,
          whatsappCode: whatsappCode.trim(),
          whatsappNumber: whatsappNumber.trim(),
          timezone: timezone.trim() || "UTC",
          preferredSlot,
          preferredDate: preferredDate || undefined,
          serviceInterest,
          goals: goals.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(
          data.error || "Please check all required fields and try again."
        );
        setSubmitting(false);
        return;
      }
      setConfirmedRef(data.reference);
    } catch {
      setErrorMsg("Unable to submit right now. Please try again shortly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Book a Free Discovery Call"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2B24]/65 p-3 backdrop-blur-sm sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25 }}
          className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-[2rem] border border-[#82927A]/25 bg-[#F8F6F0] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#82927A]/15 bg-[#EDE8DD] px-6 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                Complimentary 1-to-1 Consultation
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#1D2722]">
                Book a Free Discovery Call
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-full p-2 text-[#4A5750] hover:bg-[#F8F6F0]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {confirmedRef ? (
              <div className="py-4 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#82927A]/15 text-[#263B32]">
                  <CheckCircle2 className="h-9 w-9" />
                </div>
                <h4 className="font-display text-3xl font-semibold text-[#263B32]">
                  Discovery Call Requested
                </h4>
                <p className="text-sm text-[#4A5750] max-w-md mx-auto">
                  Thank you, {fullName}. Your request (Reference{" "}
                  <strong className="text-[#263B32]">{confirmedRef}</strong>)
                  has been recorded for timezone <strong>{timezone}</strong>.
                  Suddha&apos;s team will confirm your video call link via email
                  and WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-[#263B32] px-8 py-3 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      Country *
                    </label>
                    <select
                      value={country}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                    >
                      {COUNTRY_OPTIONS.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      WhatsApp Number *
                    </label>
                    <div className="flex gap-2">
                      <input
                        required
                        type="text"
                        value={whatsappCode}
                        onChange={(e) => setWhatsappCode(e.target.value)}
                        className="w-20 rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-3 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                      />
                      <input
                        required
                        type="tel"
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="Phone number"
                        className="flex-1 rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      Your Timezone
                    </label>
                    <div className="relative flex items-center">
                      <Globe className="absolute left-3 h-4 w-4 text-[#5B6D56]" />
                      <input
                        type="text"
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] pl-9 pr-3 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      Preferred Time ({timezone})
                    </label>
                    <select
                      value={preferredSlot}
                      onChange={(e) => setPreferredSlot(e.target.value)}
                      className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                    >
                      {CALL_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      Preferred Date (Optional)
                    </label>
                    <div className="relative flex items-center">
                      <Calendar className="absolute left-3 h-4 w-4 text-[#5B6D56] pointer-events-none" />
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] pl-9 pr-3 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      Area of Interest
                    </label>
                    <select
                      value={serviceInterest}
                      onChange={(e) => setServiceInterest(e.target.value)}
                      className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                    >
                      {SERVICE_INTERESTS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                      What would you like support with? (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={goals}
                      onChange={(e) => setGoals(e.target.value)}
                      placeholder="Share your goals, lifestyle challenges, or questions..."
                      className="w-full rounded-xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#263B32] px-6 py-3.5 text-sm font-semibold text-[#F8F6F0] shadow-md transition-colors hover:bg-[#263B32] disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Confirm Discovery Call Request</span>
                </button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
