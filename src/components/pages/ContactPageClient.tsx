"use client";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  Send,
} from "lucide-react";
import { useState } from "react";
import { useSiteModals } from "@/components/SiteShell";
import { BRAND_CONTACT } from "@/data/site-content";

export function ContactPageClient() {
  const { openDiscoveryCall } = useSiteModals();
  const [enquiryType, setEnquiryType] = useState<
    | "COACHING"
    | "EMOTIONAL_SUPPORT"
    | "CORPORATE_TRAINING"
    | "INDIA_CLASSES"
    | "GENERAL"
  >("COACHING");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("United States");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          country: country.trim() || undefined,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send message.");
        setSubmitting(false);
        return;
      }
      setConfirmedRef(data.reference);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FCF8F0] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
              Connect Worldwide
            </span>
            <h1 className="font-display text-4xl font-semibold text-[#1F291E] sm:text-5xl">
              Begin a Conversation with Sudha
            </h1>
            <p className="text-base leading-relaxed text-[#4D594B]">
              Whether you are in the USA, UK, Australia, UAE or India—book a
              timezone-aware Free Discovery Call or send an enquiry about
              coaching, workshops or yoga classes.
            </p>

            <div className="rounded-3xl border border-[#547C50]/20 bg-[#F6EFE2] p-6 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#1F291E]">
                Prefer a Live Video Discovery Call?
              </h2>
              <p className="text-sm text-[#4D594B]">
                Select a convenient time window in your local timezone.
              </p>
              <button
                type="button"
                onClick={() => openDiscoveryCall()}
                className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Discovery Call</span>
              </button>
            </div>

            <div className="rounded-3xl border border-[#547C50]/15 bg-[#FFFDF8] p-6 text-sm text-[#4D594B] space-y-2">
              <p className="flex items-center gap-2 font-semibold text-[#1F291E]">
                <Mail className="h-4 w-4 text-[#547C50]" />
                <a href={`mailto:${BRAND_CONTACT.email}`} className="hover:underline">
                  {BRAND_CONTACT.email}
                </a>
              </p>
              <p className="flex items-center gap-2 text-xs text-[#4D594B]">
                <Mail className="h-3.5 w-3.5 text-[#547C50]" />
                <a href={`mailto:${BRAND_CONTACT.secondaryEmail}`} className="hover:underline">
                  {BRAND_CONTACT.secondaryEmail}
                </a>
              </p>
              <p className="text-xs font-medium text-[#2E5228]">
                WhatsApp:{" "}
                <a
                  href={BRAND_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {BRAND_CONTACT.whatsappDisplay}
                </a>
              </p>
              <p className="text-xs">
                YouTube:{" "}
                <a
                  href={BRAND_CONTACT.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2E5228] underline"
                >
                  {BRAND_CONTACT.youtubeHandle}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[2rem] border border-[#547C50]/22 bg-[#FFFDF8] p-7 shadow-xl sm:p-9">
              <h2 className="font-display text-3xl font-semibold text-[#1F291E]">
                Send an Enquiry
              </h2>

              {confirmedRef ? (
                <div className="mt-6 rounded-2xl border border-[#547C50]/25 bg-[#F6EFE2] p-6 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#2E5228]" />
                  <h3 className="font-display text-2xl font-semibold text-[#2E5228]">
                    Message Received
                  </h3>
                  <p className="text-sm text-[#4D594B]">
                    Thank you, {fullName}. Reference:{" "}
                    <strong>{confirmedRef}</strong>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {errorMsg && (
                    <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                        Enquiry Topic
                      </label>
                      <select
                        value={enquiryType}
                        onChange={(e) =>
                          setEnquiryType(
                            e.target.value as typeof enquiryType
                          )
                        }
                        className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                      >
                        <option value="COACHING">
                          Holistic Wellness &amp; Lifestyle Coaching (1-to-1)
                        </option>
                        <option value="EMOTIONAL_SUPPORT">
                          Emotional Wellbeing &amp; Mind-Body Support
                        </option>
                        <option value="CORPORATE_TRAINING">
                          Personal Growth / Corporate &amp; Institutional Training
                        </option>
                        <option value="INDIA_CLASSES">
                          India Online &amp; Studio Yoga Classes
                        </option>
                        <option value="GENERAL">General Question</option>
                      </select>
                    </div>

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
                        WhatsApp / Phone
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#4D594B] mb-1">
                        Message *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full rounded-xl border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-8 py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>Send Enquiry</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
