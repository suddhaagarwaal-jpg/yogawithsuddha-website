"use client";

import {
  AlertCircle,
  Award,
  Briefcase,
  CheckCircle2,
  Loader2,
  Send,
  Users,
} from "lucide-react";
import { useState } from "react";
import {
  TRAINING_AUDIENCES,
  TRAINING_CATEGORIES,
} from "@/data/site-content";

export function TrainingWorkshopsClient() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "Leadership Development",
  ]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [audienceType, setAudienceType] = useState("Corporate Organisations");
  const [audienceSize, setAudienceSize] = useState("20–50 participants");
  const [deliveryMode, setDeliveryMode] = useState("Online Live Workshop");
  const [durationPreference, setDurationPreference] = useState(
    "Half-Day Workshop (3–4 Hours)"
  );
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  const toggleCategory = (title: string) => {
    setSelectedCategories((prev) =>
      prev.includes(title)
        ? prev.filter((item) => item !== title)
        : [...prev, title]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType: "CORPORATE_TRAINING",
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          organisation: organisation.trim() || audienceType,
          audienceSize,
          deliveryMode,
          durationPreference,
          moduleCategories: selectedCategories,
          message:
            message.trim() ||
            `Training proposal request for ${audienceType} (${audienceSize}, ${deliveryMode})`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to submit training proposal request.");
        setSubmitting(false);
        return;
      }
      setConfirmedRef(data.reference);
    } catch {
      setErrorMsg("Network error submitting request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8F6F0] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
            <Award className="h-3.5 w-3.5" />
            <span>Division 03 • JCI National Trainer of India</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1D2722] sm:text-5xl">
            Personal Growth, Leadership &amp; Professional Training
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4A5750] sm:text-lg">
            Awarded <strong>National Trainer of JCI India (2015)</strong>,
            Sudha Agarwaal facilitates over 30 proposed training and personal
            development modules tailored for individuals, educational
            institutions and organisations—available online and on-site.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#proposal-form"
              className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-7 py-3.5 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
            >
              <Briefcase className="h-4 w-4" />
              <span>Request a Training Proposal</span>
            </a>
          </div>
        </div>

        {/* Target Audiences */}
        <div className="mt-10 rounded-3xl border border-[#82927A]/18 bg-[#EDE8DD] p-6">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B6D56]">
            <Users className="h-4 w-4" />
            <span>Who We Partner With</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TRAINING_AUDIENCES.map((aud) => (
              <span
                key={aud}
                className="rounded-full border border-[#82927A]/20 bg-[#FFFEFA] px-4 py-1.5 text-xs font-semibold text-[#263B32]"
              >
                {aud}
              </span>
            ))}
          </div>
        </div>

        {/* 7 Module Categories */}
        <div className="mt-14">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-semibold text-[#1D2722]">
                Proposed Training &amp; Workshop Modules
              </h2>
              <p className="mt-1 text-sm text-[#4A5750]">
                Select any combination of modules below—workshops are
                customised and priced per proposal based on audience size,
                duration and delivery format.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TRAINING_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 shadow-sm"
              >
                <h3 className="font-display text-2xl font-semibold text-[#263B32]">
                  {cat.title}
                </h3>
                <p className="mt-1 text-xs text-[#4A5750]">{cat.subtitle}</p>
                <ul className="mt-4 flex-1 space-y-2 border-t border-[#82927A]/12 pt-4">
                  {cat.modules.map((mod) => (
                    <li
                      key={mod}
                      className="flex items-start gap-2 text-sm text-[#1D2722]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6D56]" />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Request a Training Proposal Form */}
        <section
          id="proposal-form"
          className="mt-16 rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-7 shadow-xl sm:p-10"
        >
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
              Customised Workshops &amp; Seminars
            </span>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#1D2722] sm:text-4xl">
              Request a Training Proposal
            </h2>
            <p className="mt-2 text-sm text-[#4A5750]">
              Share your audience details, preferred delivery mode and topics.
              Custom proposals are prepared after reviewing your requirements.
            </p>
          </div>

          {confirmedRef ? (
            <div className="mt-8 rounded-2xl border border-[#82927A]/25 bg-[#EDE8DD] p-6 text-center space-y-3">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#263B32]" />
              <h3 className="font-display text-2xl font-semibold text-[#263B32]">
                Training Proposal Request Received
              </h3>
              <p className="text-sm text-[#4A5750]">
                Thank you, {fullName}. Reference ID:{" "}
                <strong className="text-[#263B32]">{confirmedRef}</strong>.
                Sudha will review your workshop goals and follow up shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmedRef(null);
                  setMessage("");
                }}
                className="rounded-full bg-[#263B32] px-6 py-2.5 text-xs font-semibold text-[#F8F6F0]"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              {errorMsg && (
                <div className="flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-2.5">
                  Select Topics / Module Categories of Interest
                </p>
                <div className="flex flex-wrap gap-2">
                  {TRAINING_CATEGORIES.map((cat) => {
                    const active = selectedCategories.includes(cat.title);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.title)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[#263B32] text-[#F8F6F0]"
                            : "border border-[#82927A]/25 bg-[#F8F6F0] text-[#263B32] hover:bg-[#EDE8DD]"
                        }`}
                      >
                        {cat.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Contact Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Work / Institutional Email *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@organisation.com"
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 / +1 / +44 ..."
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Organisation / Institution Name
                  </label>
                  <input
                    type="text"
                    value={organisation}
                    onChange={(e) => setOrganisation(e.target.value)}
                    placeholder="Company, School, College, or Group"
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Audience Type
                  </label>
                  <select
                    value={audienceType}
                    onChange={(e) => setAudienceType(e.target.value)}
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  >
                    {TRAINING_AUDIENCES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Estimated Audience Size
                  </label>
                  <select
                    value={audienceSize}
                    onChange={(e) => setAudienceSize(e.target.value)}
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  >
                    <option>10–20 participants</option>
                    <option>20–50 participants</option>
                    <option>50–150 participants</option>
                    <option>150+ participants</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Delivery Format
                  </label>
                  <select
                    value={deliveryMode}
                    onChange={(e) => setDeliveryMode(e.target.value)}
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  >
                    <option>Online Live Workshop</option>
                    <option>On-Site Training (India)</option>
                    <option>Hybrid / Multi-Session Series</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Preferred Duration
                  </label>
                  <select
                    value={durationPreference}
                    onChange={(e) => setDurationPreference(e.target.value)}
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  >
                    <option>60–90 Minute Keynote / Wellness Break</option>
                    <option>Half-Day Workshop (3–4 Hours)</option>
                    <option>Full-Day Intensive Training</option>
                    <option>Multi-Week / Recurring Institutional Programme</option>
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A5750] mb-1">
                    Objectives, Preferred Dates &amp; Notes *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your goals, participant profile, city (if on-site), and tentative timeline..."
                    className="w-full rounded-xl border border-[#82927A]/25 bg-[#F8F6F0] px-4 py-2.5 text-sm text-[#1D2722] focus:border-[#82927A] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-8 py-3.5 text-sm font-semibold text-[#F8F6F0] shadow-md hover:bg-[#263B32] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Request a Training Proposal</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
