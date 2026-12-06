"use client";

import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Play,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CountrySelector } from "@/components/CountrySelector";
import { FaqSection } from "@/components/sections/FaqSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { useSiteModals } from "@/components/SiteShell";
import {
  ABOUT_CONTENT,
  BRAND_CONTACT,
  COACHING_PROCESS_STEPS,
  type FaqItem,
  FIVE_PILLARS,
  HERO_CONTENT,
  SERVICE_DIVISIONS,
  type TestimonialItem,
  TRUST_HIGHLIGHTS,
} from "@/data/site-content";
import {
  formatFixedPrice,
  MARKET_COUNTRIES,
  type MarketCountryCode,
  type PricingCatalogConfig,
} from "@/lib/pricing-config";

interface HomePlatformProps {
  faqs: FaqItem[];
  catalog: PricingCatalogConfig;
  testimonials: TestimonialItem[];
}

export function HomePlatform({
  faqs,
  catalog,
  testimonials,
}: HomePlatformProps) {
  const {
    selectedMarket,
    setSelectedMarket,
    openTrialBooking,
    openPrivateBooking,
  } = useSiteModals();
  const [videoOpen, setVideoOpen] = useState(false);

  const market = MARKET_COUNTRIES[selectedMarket];
  const privatePrice = catalog.privateCoaching.pricesMinor[selectedMarket];
  const trialPrice = catalog.trialSession.pricesMinor[selectedMarket];

  const isIndia = selectedMarket === "INDIA";
  const intlCode = (isIndia ? "USA" : selectedMarket) as Exclude<
    MarketCountryCode,
    "INDIA"
  >;
  const group1m = isIndia
    ? catalog.indiaGroupBatches[0]?.offlineOneMonthInrMinor ?? 80000
    : catalog.internationalGroup.oneMonthPricesMinor[intlCode];
  const group3m = isIndia
    ? catalog.indiaGroupBatches[0]?.onlineThreeMonthsInrMinor ?? 180000
    : catalog.internationalGroup.threeMonthPricesMinor[intlCode];

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative bg-[#FCF8F0] pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#2E5228]">
              <Sparkles className="h-3.5 w-3.5 text-[#547C50]" />
              <span>15 Years Experience • International &amp; India</span>
            </span>

            <h1 className="font-display mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-[#1F291E] sm:text-5xl lg:text-[3.4rem]">
              A Healthier You.{" "}
              <span className="text-[#547C50] italic font-normal">
                A More Balanced Life.
              </span>{" "}
              A Stronger You.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4D594B] sm:text-lg">
              {HERO_CONTENT.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              {!isIndia ? (
                <button
                  type="button"
                  onClick={() => openTrialBooking(selectedMarket)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-3.5 text-sm font-semibold text-[#FCF8F0] shadow-md transition-colors hover:bg-[#2E5228]"
                >
                  <Calendar className="h-4 w-4" />
                  <span>
                    Book a Trial Session (
                    {formatFixedPrice(trialPrice, market.currency)})
                  </span>
                </button>
              ) : (
                <Link
                  href="/india-yoga-classes"
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-3.5 text-sm font-semibold text-[#FCF8F0] shadow-md transition-colors hover:bg-[#2E5228]"
                >
                  <Users className="h-4 w-4" />
                  <span>Explore India Yoga Classes (₹800 / ₹1,800)</span>
                </Link>
              )}

              <Link
                href="/wellness-coaching"
                className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/35 bg-[#FFFDF8] px-6 py-3.5 text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
              >
                <span>Explore Programmes</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-5 border-t border-[#547C50]/15 pt-5">
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#F6EFE2] pr-4 pl-1.5 py-1.5 text-xs font-semibold text-[#2E5228] border border-[#547C50]/20 hover:bg-[#EFE4D1]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#547C50] text-[#FCF8F0]">
                  <Play className="h-3 w-3 fill-current ml-0.5" />
                </span>
                <span>Watch Welcome Message</span>
              </button>
              <Link
                href="/training-workshops"
                className="text-xs font-semibold text-[#547C50] hover:text-[#2E5228] underline underline-offset-4"
              >
                Enquire About Corporate Training &rarr;
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[#547C50]/20 bg-[#F6EFE2] shadow-xl">
              <Image
                src={HERO_CONTENT.heroImage}
                alt={HERO_CONTENT.heroImageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E3B1A]/60 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-6 right-6 text-[#FCF8F0]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
                  {BRAND_CONTACT.founderName} • Yoga with Suddha
                </p>
                <p className="font-display text-lg font-medium sm:text-2xl">
                  Yoga Trainer | Life Coach | JCI National Trainer of India
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST HIGHLIGHTS */}
      <section className="bg-[#F6EFE2] py-12 border-y border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_HIGHLIGHTS.map((item) => (
              <div
                key={item.value}
                className="rounded-3xl border border-[#547C50]/15 bg-[#FFFDF8] p-5"
              >
                <p className="font-display text-3xl font-semibold text-[#2E5228]">
                  {item.value}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4D594B] sm:text-sm">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. COUNTRY-SPECIFIC PRICING OVERVIEW (Single Country Selector) */}
      <section className="bg-[#FCF8F0] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                Transparent Country Pricing
              </span>
              <h2 className="font-display mt-2 text-3xl font-semibold text-[#1F291E] sm:text-4xl">
                Choose Your Coaching or Class Format ({market.label})
              </h2>
            </div>
            <CountrySelector
              value={selectedMarket}
              onChange={setSelectedMarket}
            />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {/* Card 1: 60-Min Paid Introductory Trial (USA, UK, Australia, UAE only) OR India Guidance */}
            {!isIndia ? (
              <div className="flex flex-col rounded-[2rem] border border-[#547C50]/18 bg-[#FFFDF8] p-7">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                  One-Time 60-Minute Session (USA, UK, AU, UAE)
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#1F291E]">
                  Introductory Session with Sudha
                </h3>
                <p className="font-display mt-4 text-4xl font-semibold text-[#2E5228]">
                  {formatFixedPrice(trialPrice, market.currency)}{" "}
                  <span className="text-xs font-sans font-normal text-[#4D594B]">
                    {market.currency}
                  </span>
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4D594B]">
                  {catalog.trialSession.description} Credited in full if you
                  enrol in the 20-hour programme within{" "}
                  {catalog.trialSession.creditWindowDays} calendar days.
                </p>
                <button
                  type="button"
                  onClick={() => openTrialBooking(selectedMarket)}
                  className="mt-6 w-full rounded-full border border-[#547C50] py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0] transition-colors"
                >
                  Book a Trial Session
                </button>
              </div>
            ) : (
              <div className="flex flex-col rounded-[2rem] border border-[#547C50]/18 bg-[#FFFDF8] p-7">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                  India Clients • Personal Enquiry
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#1F291E]">
                  Personal Consultation &amp; Guidance
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4D594B]">
                  The paid 60-minute introductory trial is exclusively for USA,
                  UK, Australia and UAE residents. Clients in India can join
                  our daily online/studio yoga batches or send a coaching
                  enquiry directly.
                </p>
                <Link
                  href="/contact"
                  className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-[#547C50] py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0] transition-colors"
                >
                  Contact Sudha Directly
                </Link>
              </div>
            )}

            {/* Card 2: 20-Hour Personal Coaching */}
            <div className="flex flex-col rounded-[2rem] border border-[#547C50] bg-[#2E5228] p-7 text-[#FCF8F0] shadow-xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#EAD9BA]">
                Flagship 1-to-1 Coaching • 4 Weeks
              </span>
              <h3 className="font-display mt-2 text-2xl font-semibold">
                {catalog.privateCoaching.title}
              </h3>
              <p className="font-display mt-4 text-4xl font-semibold text-[#EAD9BA]">
                {formatFixedPrice(privatePrice, market.currency)}{" "}
                <span className="text-xs font-sans font-normal text-[#FCF8F0]/80">
                  {market.currency}
                </span>
              </p>
              <p className="mt-1 text-xs text-[#EAD9BA]">
                {catalog.privateCoaching.totalSessions} sessions ×{" "}
                {catalog.privateCoaching.sessionDurationMin} min (Mon–Fri)
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#FCF8F0]/85">
                Personalised online one-to-one coaching built on the 5-Pillar
                Wellness Method. Trial fee credited within 7 days.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => openPrivateBooking(selectedMarket)}
                  className="w-full rounded-full bg-[#FCF8F0] py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#EAD9BA]"
                >
                  Enrol in 20-Hour Programme
                </button>
                <Link
                  href="/wellness-coaching"
                  className="text-center text-xs text-[#EAD9BA] underline underline-offset-4"
                >
                  View Programme Details
                </Link>
              </div>
            </div>

            {/* Card 3: Live Group Yoga */}
            <div className="flex flex-col rounded-[2rem] border border-[#547C50]/18 bg-[#FFFDF8] p-7">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                {isIndia ? "India Online & Studio" : "Live Online Group Yoga"}
              </span>
              <h3 className="font-display mt-2 text-2xl font-semibold text-[#1F291E]">
                {isIndia
                  ? "India Group Yoga Batches"
                  : "International Live Group Yoga"}
              </h3>
              <div className="mt-4 flex items-baseline gap-4">
                <div>
                  <p className="text-[11px] uppercase text-[#4D594B]">
                    {isIndia ? "Offline 1 Month" : "1 Month"}
                  </p>
                  <p className="font-display text-3xl font-semibold text-[#2E5228]">
                    {formatFixedPrice(group1m, market.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase text-[#4D594B]">
                    3 Months
                  </p>
                  <p className="font-display text-3xl font-semibold text-[#2E5228]">
                    {formatFixedPrice(group3m, market.currency)}
                  </p>
                </div>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4D594B]">
                60-minute fixed IST batches (7:00 AM &amp; 11:00 AM IST).{" "}
                {isIndia
                  ? "Includes 7 AM Unisex and 11 AM Female-Only batches."
                  : "Displayed in your local timezone on registration."}
              </p>
              <Link
                href={isIndia ? "/india-yoga-classes" : "/wellness-coaching"}
                className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-[#547C50] py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0] transition-colors"
              >
                {isIndia ? "View India Batches" : "Join International Group"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THREE SERVICE DIVISIONS */}
      <section className="bg-[#F6EFE2] py-16 sm:py-20 border-y border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-semibold text-[#1F291E] sm:text-4xl">
              Three Dedicated Service Divisions
            </h2>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {SERVICE_DIVISIONS.map((div) => (
              <div
                key={div.id}
                className="flex flex-col rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-7"
              >
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#547C50]">
                  {div.badge}
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#1F291E]">
                  {div.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4D594B]">
                  {div.description}
                </p>
                <Link
                  href={div.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2E5228] hover:text-[#547C50]"
                >
                  <span>{div.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SHORT 5-PILLAR & ABOUT BRIDGE (No duplicated certificates) */}
      <section className="bg-[#FCF8F0] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-sm">
                <div className="relative aspect-square overflow-hidden rounded-full border border-[#547C50]/20 bg-[#FFFDF8] p-2.5 shadow-lg">
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <Image
                      src={ABOUT_CONTENT.portraitImage}
                      alt={ABOUT_CONTENT.portraitAlt}
                      fill
                      sizes="380px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                Founder &amp; Methodology
              </span>
              <h2 className="font-display text-3xl font-semibold text-[#1F291E] sm:text-4xl">
                {ABOUT_CONTENT.heading}
              </h2>
              <p className="text-base leading-relaxed text-[#4D594B]">
                {ABOUT_CONTENT.paragraphs[0]} {ABOUT_CONTENT.paragraphs[1]}
              </p>

              <div className="flex flex-wrap gap-2">
                {FIVE_PILLARS.map((p) => (
                  <span
                    key={p.number}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#547C50]/20 bg-[#FFFDF8] px-3.5 py-1.5 text-xs font-semibold text-[#2E5228]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#547C50]" />
                    <span>{p.title}</span>
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                >
                  <span>About Sudha</span>
                </Link>
                <Link
                  href="/approach"
                  className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/35 px-6 py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                >
                  <Compass className="h-4 w-4" />
                  <span>5-Pillar Method</span>
                </Link>
                <Link
                  href="/credentials"
                  className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/35 px-6 py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                >
                  <Award className="h-4 w-4" />
                  <span>Verified Credentials</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW COACHING WORKS */}
      <section className="bg-[#FFFDF8] py-16 border-y border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-center text-3xl font-semibold text-[#1F291E] sm:text-4xl">
            How Your Coaching Journey Works
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COACHING_PROCESS_STEPS.map((s) => (
              <div
                key={s.step}
                className="rounded-3xl border border-[#547C50]/15 bg-[#FCF8F0] p-6"
              >
                <span className="font-display text-3xl font-semibold text-[#547C50]">
                  {s.step}
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#1F291E]">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-[#4D594B]">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS (Shown on Home, hidden from top bar) */}
      <TestimonialsSection testimonials={testimonials} isHomeSection />

      {/* 8. FAQS */}
      <FaqSection faqs={faqs} />

      {/* 8. FINAL BOOKING & ENQUIRY SECTION */}
      <section className="bg-[#2E5228] py-20 text-[#FCF8F0]">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="font-display text-4xl font-semibold sm:text-5xl">
            Begin with Clarity &amp; Personal Attention
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#FCF8F0]/85">
            Schedule your 60-minute introductory session in your local timezone
            or enquire about institutional training workshops.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <button
              type="button"
              onClick={() => openTrialBooking(selectedMarket)}
              className="inline-flex items-center gap-2 rounded-full bg-[#FCF8F0] px-7 py-3.5 text-sm font-semibold text-[#2E5228] hover:bg-[#EAD9BA]"
            >
              <Calendar className="h-4 w-4" />
              <span>Book a Trial Session</span>
            </button>
            <Link
              href="/training-workshops"
              className="inline-flex items-center gap-2 rounded-full border border-[#EAD9BA]/45 px-7 py-3.5 text-sm font-semibold text-[#EAD9BA] hover:bg-[#FCF8F0]/10"
            >
              <Briefcase className="h-4 w-4" />
              <span>Enquire About Training</span>
            </Link>
            <Link
              href="/india-yoga-classes"
              className="inline-flex items-center gap-2 rounded-full border border-[#FCF8F0]/35 px-7 py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#FCF8F0]/10"
            >
              <Users className="h-4 w-4" />
              <span>India Group Yoga</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Welcome Video Modal */}
      {videoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Welcome message from Sudha Agarwaal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E3B1A]/75 p-4 backdrop-blur-sm"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#547C50]/30 bg-[#FCF8F0] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-lg font-semibold text-[#2E5228]">
                {ABOUT_CONTENT.introVideo.caption}
              </p>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                aria-label="Close video"
                className="rounded-full p-1.5 text-[#4D594B] hover:bg-[#F6EFE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mx-auto aspect-[9/16] max-h-[72vh] overflow-hidden rounded-2xl bg-black">
              <video
                controls
                autoPlay
                playsInline
                poster={ABOUT_CONTENT.introVideo.posterSrc}
                className="h-full w-full object-contain"
              >
                <source src={ABOUT_CONTENT.introVideo.mp4Src} type="video/mp4" />
                <source
                  src={ABOUT_CONTENT.introVideo.movSrc}
                  type="video/quicktime"
                />
              </video>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
