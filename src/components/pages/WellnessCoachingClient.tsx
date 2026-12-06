"use client";

import { Calendar, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useSiteModals } from "@/components/SiteShell";
import {
  COACHING_PROCESS_STEPS,
  FIVE_PILLARS,
  type WellnessCoachingConfig,
} from "@/data/site-content";
import { formatMinorCurrency, type SupportedCurrency } from "@/lib/currencies";

export function WellnessCoachingClient({
  config,
}: {
  config: WellnessCoachingConfig;
}) {
  const { openDiscoveryCall, openBooking } = useSiteModals();
  const [currency, setCurrency] = useState<SupportedCurrency>("USD");

  const priceMap: Record<SupportedCurrency, number> = {
    USD: config.priceUsdMinor,
    GBP: config.priceGbpMinor,
    AUD: config.priceAudMinor,
    AED: Math.round(config.priceUsdMinor * 3.67),
    INR: config.priceInrMinor,
  };

  return (
    <div className="bg-[#FCF8F0]">
      {/* Hero */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                <Globe2 className="h-3.5 w-3.5" />
                <span>Division 01 • International 1-to-1 Coaching</span>
              </span>
              <h1 className="font-display mt-4 text-4xl font-semibold leading-tight text-[#1F291E] sm:text-5xl">
                {config.title}
              </h1>
              <p className="mt-4 text-base leading-relaxed text-[#4D594B] sm:text-lg">
                {config.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <button
                  type="button"
                  onClick={() =>
                    openDiscoveryCall(
                      "Holistic Wellness & Lifestyle Coaching (1-to-1)"
                    )
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-7 py-3.5 text-sm font-semibold text-[#FCF8F0] shadow-md hover:bg-[#2E5228]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>Book a Free Discovery Call</span>
                </button>
                <Link
                  href="/approach"
                  className="inline-flex items-center rounded-full border border-[#547C50]/35 px-6 py-3.5 text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                >
                  Explore the 5-Pillar Method
                </Link>
              </div>
            </div>

            {/* Editable Investment Card */}
            <div className="lg:col-span-5">
              <div className="rounded-[2rem] border border-[#547C50]/25 bg-[#FFFDF8] p-7 shadow-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                    Indicative Coaching Investment
                  </span>
                  <div className="flex gap-1">
                    {(["USD", "GBP", "AUD", "INR"] as SupportedCurrency[]).map(
                      (c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCurrency(c)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            currency === c
                              ? "bg-[#547C50] text-[#FCF8F0]"
                              : "bg-[#F6EFE2] text-[#4D594B]"
                          }`}
                        >
                          {c}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-baseline gap-2">
                  <span className="font-display text-5xl font-semibold text-[#2E5228]">
                    {formatMinorCurrency(priceMap[currency], currency)}
                  </span>
                  <span className="text-xs font-medium uppercase text-[#4D594B]">
                    {currency}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4D594B]">
                  {config.isPriceEditableNote}
                </p>

                <div className="mt-5 border-t border-[#547C50]/12 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2E5228] mb-2.5">
                    What Coaching Supports
                  </p>
                  <ul className="space-y-2">
                    {config.includedPillars.map((inc) => (
                      <li
                        key={inc}
                        className="flex items-start gap-2 text-sm text-[#1F291E]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#547C50]" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-4 rounded-xl bg-[#F6EFE2] px-3.5 py-2.5 text-xs text-[#4D594B]">
                  {config.durationNote}
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      openDiscoveryCall(
                        "Holistic Wellness & Lifestyle Coaching (1-to-1)"
                      )
                    }
                    className="w-full rounded-full bg-[#547C50] py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                  >
                    Book a Free Discovery Call
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openBooking("holistic-wellness-coaching", currency)
                    }
                    className="w-full rounded-full border border-[#547C50]/35 py-3 text-xs font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                  >
                    Ready to Enrol? Proceed to Booking
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Pillar Method */}
      <section className="bg-[#F6EFE2] py-16 sm:py-20 border-y border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold text-[#1F291E] sm:text-4xl">
              The Suddha 5-Pillar Wellness Method
            </h2>
            <p className="mt-2 text-sm text-[#4D594B] sm:text-base">
              Every 1-to-1 coaching journey weaves these five foundations
              together so daily habits become effortless and lasting.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {FIVE_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6"
              >
                <span className="font-display text-3xl font-semibold text-[#547C50]/65">
                  {pillar.number}
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#1F291E]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm text-[#4D594B]">{pillar.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process + Scope Note */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-center text-3xl font-semibold text-[#1F291E]">
            How Personalised Coaching Begins
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {COACHING_PROCESS_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-[#547C50]/15 bg-[#FFFDF8] p-5"
              >
                <p className="font-display text-2xl font-semibold text-[#547C50]">
                  {s.step}
                </p>
                <h3 className="font-display mt-2 text-xl font-semibold text-[#1F291E]">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#4D594B]">{s.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[#547C50]/20 bg-[#F6EFE2] p-5 text-xs leading-relaxed text-[#4D594B]">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#547C50]" />
            <p>
              <strong>Scope of Practice:</strong> Holistic wellness coaching
              focuses on lifestyle habits, yoga, movement, breathwork, mindset
              and general nutrition guidance. It complements—and never replaces—
              medical diagnosis or treatment from your physician.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
