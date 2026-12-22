"use client";

import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Heart,
  PhoneCall,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useSiteModals } from "@/components/SiteShell";

const SUPPORT_PILLARS = [
  {
    title: "Gentle Yoga & Grounding Movement",
    detail:
      "Slow, accessible postures paced to release physical tension and reconnect safely with the body.",
  },
  {
    title: "Mindfulness & Meditation",
    detail:
      "Quiet, present-moment awareness practices informed by years of residential meditation discipline.",
  },
  {
    title: "Calming Breathing Practices",
    detail:
      "Gentle pranayama and paced exhalation techniques to support everyday nervous-system regulation.",
  },
  {
    title: "Healthy Lifestyle Routines",
    detail:
      "Practical sleep, morning and evening rhythm adjustments for steadier daily energy.",
  },
  {
    title: "Self-Awareness & Goal-Setting",
    detail:
      "Constructive reflection and small, achievable personal steps that restore confidence.",
  },
  {
    title: "General Stress-Management Practices",
    detail:
      "Everyday tools for navigating overwhelm, fatigue and life transitions with greater calm.",
  },
];

const HELPLINES = [
  { region: "United States & Canada", contact: "Call or text 988 (Suicide & Crisis Lifeline)" },
  { region: "United Kingdom", contact: "NHS 111 (option 2) or Samaritans 116 123" },
  { region: "Australia", contact: "Lifeline 13 11 14 or Beyond Blue 1300 22 4636" },
  { region: "India", contact: "Tele-MANAS 14416 or Kiran Helpline 1800-599-0019" },
  { region: "Immediate Emergency", contact: "Contact local emergency services (911 / 999 / 000 / 112)" },
];

export function EmotionalWellbeingClient() {
  const { openDiscoveryCall } = useSiteModals();

  return (
    <div className="bg-[#F8F6F0] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
            <Heart className="h-3.5 w-3.5" />
            <span>Division 02 • Non-Clinical Mind-Body Support</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1D2722] sm:text-5xl">
            Emotional Wellbeing &amp; Mind-Body Support
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4A5750] sm:text-lg">
            Alongside 15 years of coaching experience in wellness and personal development, Suddha
            supports clients navigating everyday stress, low energy and
            emotional overwhelm through gentle, structured lifestyle, yoga and
            mindfulness practices.
          </p>
        </div>

        {/* Mandatory Visible Non-Clinical Disclaimer */}
        <div className="mt-8 rounded-3xl border-2 border-[#B69B65] bg-[#FFFEFA] p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-[#8F6F35]" />
            <div className="space-y-2 text-sm leading-relaxed text-[#4A5750]">
              <p className="font-semibold text-[#1D2722]">
                Important Wellness &amp; Non-Clinical Scope Notice
              </p>
              <p>
                Emotional Wellbeing &amp; Mind-Body Support offered by Yoga with
                Suddha is a <strong>non-clinical lifestyle and wellness service</strong>.
                Suddha Agarwaal is a yoga trainer, life coach and wellness
                professional—not a licensed psychologist, psychiatrist, clinical
                counsellor or medical therapist.
              </p>
              <p>
                This service does <strong>not</strong> diagnose, cure, treat or
                manage clinical depression or any medical or mental-health
                disorder, and is never a substitute for professional medical or
                psychiatric care. To ensure responsible intake, automatic online
                checkout is intentionally disabled for this service—every
                enquiry begins with a careful conversation.
              </p>
            </div>
          </div>
        </div>

        {/* Six Non-Clinical Support Practices */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SUPPORT_PILLARS.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-6 shadow-sm"
            >
              <CheckCircle2 className="h-5 w-5 text-[#5B6D56]" />
              <h2 className="font-display mt-3 text-2xl font-semibold text-[#1D2722]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5750]">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Careful Intake + Crisis & Professional Mental-Health Route */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#82927A]/20 bg-[#EDE8DD] p-7 lg:col-span-6">
            <h2 className="font-display text-3xl font-semibold text-[#1D2722]">
              Begin with a Gentle Conversation
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4A5750]">
              If you are already under the care of a healthcare professional and
              would like complementary yoga, breathwork and routine support, or
              if you are seeking steadier everyday lifestyle habits, request a
              Discovery Call or send a private enquiry first.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() =>
                  openDiscoveryCall("Emotional Wellbeing & Mind-Body Support")
                }
                className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-3 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Discovery Call</span>
              </button>
              <Link
                href="/contact?type=EMOTIONAL_SUPPORT"
                className="inline-flex items-center rounded-full border border-[#82927A]/35 bg-[#FFFEFA] px-6 py-3 text-sm font-semibold text-[#263B32] hover:bg-[#F8F6F0]"
              >
                Send a Private Enquiry
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-amber-300/70 bg-amber-50/70 p-7 lg:col-span-6">
            <div className="flex items-center gap-2 text-amber-900">
              <AlertTriangle className="h-5 w-5" />
              <h2 className="font-display text-2xl font-semibold">
                Need Professional Mental-Health Support?
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-amber-950/85">
              If you are experiencing severe distress, thoughts of self-harm or
              an acute mental-health crisis, please contact a licensed clinician
              or a dedicated helpline immediately:
            </p>
            <ul className="mt-4 space-y-2 text-xs text-amber-950">
              {HELPLINES.map((h) => (
                <li key={h.region} className="flex items-start gap-2">
                  <PhoneCall className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    <strong>{h.region}:</strong> {h.contact}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
