"use client";

import { ArrowRight, Check, Clock, Globe2, Info, Users } from "lucide-react";
import { FadeInUp } from "@/components/MotionWrapper";
import type { ProgramItem } from "@/data/site-content";
import {
  CURRENCIES,
  formatMinorCurrency,
  PRIMARY_CURRENCIES,
  type SupportedCurrency,
} from "@/lib/currencies";

interface ProgramsSectionProps {
  programs: ProgramItem[];
  selectedCurrency: SupportedCurrency;
  onCurrencyChange: (currency: SupportedCurrency) => void;
  onSelectProgram: (programSlug: string) => void;
}

export function ProgramsSection({
  programs,
  selectedCurrency,
  onCurrencyChange,
  onSelectProgram,
}: ProgramsSectionProps) {
  const hasPlaceholders = programs.some((p) => p.isPlaceholder);
  const currencyMeta = CURRENCIES[selectedCurrency];

  return (
    <section
      id="programs"
      className="relative bg-[#F6EFE2] py-20 sm:py-28 border-y border-[#547C50]/12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInUp className="mx-auto max-w-3xl text-center">
          <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            Programs &amp; Pricing
          </span>
          <h2 className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1F291E] sm:text-4xl lg:text-5xl">
            Choose Your Yoga Journey
          </h2>
          <p className="mt-4 text-base text-[#4D594B] sm:text-lg">
            Flexible programs designed to help you build a healthier lifestyle,
            wherever you are in the world.
          </p>

          {/* International Currency Switcher */}
          <div className="mt-8 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] p-1.5 shadow-sm">
            {PRIMARY_CURRENCIES.map((code) => {
              const cfg = CURRENCIES[code];
              const active = selectedCurrency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "bg-[#547C50] text-[#FCF8F0] shadow-sm"
                      : "text-[#4D594B] hover:bg-[#F6EFE2] hover:text-[#1F291E]"
                  }`}
                >
                  {cfg.label}
                  {cfg.isUpcomingMarket ? " • UAE" : ""}
                </button>
              );
            })}
          </div>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#4D594B]">
            <Globe2 className="h-3.5 w-3.5 text-[#547C50]" />
            <span>
              Showing <strong>{currencyMeta.marketLabel}</strong> pricing.{" "}
              {currencyMeta.razorpayEnabledNote}
            </span>
          </p>
        </FadeInUp>

        {hasPlaceholders && (
          <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-[#C8A870]/50 bg-[#FFFDF8] px-4 py-3 text-xs leading-relaxed text-[#4D594B]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6F35]" />
            <p>
              <strong className="text-[#1F291E]">
                Editable Placeholder Plans:
              </strong>{" "}
              Final program titles, durations, inclusions, and pricing have not
              been uploaded yet. Replace these placeholders in{" "}
              <code className="rounded bg-[#F6EFE2] px-1.5 py-0.5 text-[11px] text-[#2E5228]">
                src/data/site-content.ts
              </code>{" "}
              (or your MySQL <code className="text-[11px]">Program</code> table)
              before activating live payments.
            </p>
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
          {programs.map((program) => {
            const amountMinor = program.pricesMinor[selectedCurrency];
            const formattedPrice = formatMinorCurrency(
              amountMinor,
              selectedCurrency
            );

            return (
              <div
                key={program.slug}
                className={`group relative flex h-full flex-col rounded-[2rem] border p-7 transition-all duration-300 hover:-translate-y-1.5 sm:p-8 ${
                  program.isRecommended
                    ? "border-[#547C50] bg-[#FFFDF8] shadow-[0_24px_48px_-20px_rgba(46,82,40,0.3)] ring-1 ring-[#547C50]/40"
                    : "border-[#547C50]/18 bg-[#FFFDF8] shadow-[0_14px_32px_-20px_rgba(46,82,40,0.2)] hover:border-[#547C50]/40"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F6EFE2] px-3 py-1 text-xs font-semibold text-[#2E5228]">
                    <Clock className="h-3.5 w-3.5 text-[#547C50]" />
                    {program.durationLabel}
                  </span>

                  {program.isRecommended && (
                    <span className="rounded-full bg-[#547C50] px-3 py-1 text-xs font-semibold text-[#FCF8F0]">
                      Recommended
                    </span>
                  )}
                  {program.isPlaceholder && !program.isRecommended && (
                    <span className="rounded-full border border-[#C8A870]/55 bg-[#FCF8F0] px-2.5 py-0.5 text-[11px] font-medium text-[#7A5E2A]">
                      Editable Placeholder
                    </span>
                  )}
                </div>

                <h3 className="font-display mt-5 text-2xl font-semibold text-[#1F291E] sm:text-[1.7rem]">
                  {program.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4D594B]">
                  {program.tagline}
                </p>

                {/* Price Presentation */}
                <div className="mt-6 rounded-2xl border border-[#547C50]/12 bg-[#FCF8F0] p-4">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-4xl font-semibold text-[#2E5228]">
                      {formattedPrice}
                    </span>
                    <span className="text-xs font-medium uppercase tracking-wider text-[#4D594B]">
                      {selectedCurrency}
                      {program.isPlaceholder ? " (Placeholder)" : ""}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#4D594B]">
                    {program.scheduleInfo}
                  </p>
                </div>

                {/* Suitable For */}
                <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#F6EFE2]/70 px-3.5 py-3 text-xs leading-relaxed text-[#4D594B]">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#547C50]" />
                  <span>{program.suitableFor}</span>
                </div>

                {/* Features List */}
                <ul className="mt-6 flex-1 space-y-3">
                  {program.features.map((feat, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#1F291E]"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#547C50]/12 text-[#2E5228]">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectProgram(program.slug)}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold transition-all duration-300 ${
                    program.isRecommended
                      ? "bg-[#547C50] text-[#FCF8F0] shadow-[0_10px_22px_-8px_rgba(84,124,80,0.6)] hover:bg-[#2E5228]"
                      : "border border-[#547C50] bg-transparent text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0]"
                  }`}
                >
                  <span>Book Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
