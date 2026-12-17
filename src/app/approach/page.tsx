import type { Metadata } from "next";
import { Compass } from "lucide-react";
import Link from "next/link";
import { COACHING_PROCESS_STEPS, FIVE_PILLARS } from "@/data/site-content";

export const metadata: Metadata = {
  title: "My Approach — The Suddha 5-Pillar Wellness Method",
  description:
    "Discover the Suddha 5-Pillar Wellness Method integrating Mindset, Lifestyle Correction, Yoga & Movement, Food & Nutrition Guidance, and Breathwork & Pranayama.",
};

export default function ApproachPage() {
  return (
    <div className="bg-[#F8F6F0]">
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
            <Compass className="h-3.5 w-3.5" />
            <span>Holistic Philosophy</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1D2722] sm:text-5xl">
            The Suddha 5-Pillar Wellness Method
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#4A5750] sm:text-lg">
            Sustainable wellbeing rarely comes from isolated exercises alone.
            Across 15 years of coaching, Suddha Agarwaal has seen lasting balance
            emerge when five interconnected pillars work together in daily
            life.
          </p>
        </div>

        <div className="mx-auto mt-14 max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
          {FIVE_PILLARS.map((pillar) => (
            <div
              key={pillar.number}
              className="grid grid-cols-1 items-center gap-6 rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-7 shadow-sm md:grid-cols-12"
            >
              <div className="md:col-span-2">
                <span className="font-display text-5xl font-semibold text-[#5B6D56]/60">
                  {pillar.number}
                </span>
              </div>
              <div className="md:col-span-4">
                <h2 className="font-display text-3xl font-semibold text-[#1D2722]">
                  {pillar.title}
                </h2>
              </div>
              <div className="md:col-span-6">
                <p className="text-sm leading-relaxed text-[#4A5750] sm:text-base">
                  {pillar.summary}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#EDE8DD] py-16 sm:py-20 border-t border-[#82927A]/12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-semibold text-[#1D2722] sm:text-4xl">
              How the 5 Pillars Work Together
            </h2>
            <p className="mt-3 text-sm text-[#4A5750] sm:text-base">
              Mindset prepares your commitment; lifestyle correction clears
              everyday friction; yoga and breathwork restore physical ease and
              nervous-system calm; and practical nutrition guidance sustains your
              energy throughout the day.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COACHING_PROCESS_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-3xl border border-[#82927A]/15 bg-[#FFFEFA] p-6"
              >
                <span className="font-display text-3xl font-semibold text-[#5B6D56]">
                  {s.step}
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#1D2722]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-[#4A5750]">{s.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/wellness-coaching"
              className="inline-flex items-center rounded-full bg-[#263B32] px-7 py-3.5 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
            >
              Explore 1-to-1 Wellness Coaching
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
