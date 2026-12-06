"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  HeartHandshake,
  Play,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CredentialsShowcase } from "@/components/credentials/CredentialsShowcase";
import { FadeInUp } from "@/components/MotionWrapper";
import { FaqSection } from "@/components/sections/FaqSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { useSiteModals } from "@/components/SiteShell";
import {
  ABOUT_CONTENT,
  BRAND_CONTACT,
  COACHING_PROCESS_STEPS,
  type CredentialItem,
  type FaqItem,
  FIVE_PILLARS,
  HERO_CONTENT,
  SERVICE_DIVISIONS,
  type TestimonialItem,
  TRAINING_CATEGORIES,
  TRUST_HIGHLIGHTS,
  type WellnessCoachingConfig,
} from "@/data/site-content";
import { formatMinorCurrency } from "@/lib/currencies";

interface HomePlatformProps {
  credentials: CredentialItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  wellnessConfig: WellnessCoachingConfig;
}

export function HomePlatform({
  credentials,
  testimonials,
  faqs,
  wellnessConfig,
}: HomePlatformProps) {
  const prefersReduced = useReducedMotion();
  const { openDiscoveryCall, openBooking } = useSiteModals();
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <>
      {/* 1. PREMIUM HERO SECTION */}
      <section className="relative overflow-hidden bg-[#FCF8F0] pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#547C50]/10 blur-3xl" />
          <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-[#C8A870]/16 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
          <div className="lg:col-span-6">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#547C50]/25 bg-[#F6EFE2]/95 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#2E5228]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#547C50]" />
              <span>International &amp; India • 15 Years Experience</span>
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.06 }}
              className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#1F291E] sm:text-5xl lg:text-[3.5rem]"
            >
              A Healthier You.{" "}
              <span className="text-[#547C50] italic font-normal">
                A More Balanced Life.
              </span>{" "}
              A Stronger You.
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#4D594B] sm:text-lg"
            >
              {HERO_CONTENT.subheadline}
            </motion.p>

            {/* Prominent Action Buttons */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <button
                type="button"
                onClick={() =>
                  openDiscoveryCall(
                    "Holistic Wellness & Lifestyle Coaching (1-to-1)"
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#547C50] px-6 py-3.5 text-sm font-semibold text-[#FCF8F0] shadow-[0_12px_24px_-8px_rgba(84,124,80,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2E5228]"
              >
                <Calendar className="h-4 w-4" />
                <span>{HERO_CONTENT.primaryCta}</span>
              </button>

              <a
                href="#divisions"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#547C50]/35 bg-[#FFFDF8] px-6 py-3.5 text-sm font-semibold text-[#2E5228] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#F6EFE2]"
              >
                <span>{HERO_CONTENT.secondaryCta}</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <Link
                href="/training-workshops"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#2E5228] underline decoration-[#547C50]/45 underline-offset-4 hover:text-[#547C50]"
              >
                <span>{HERO_CONTENT.tertiaryCta}</span>
              </Link>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#547C50]/15 pt-5">
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#F6EFE2] pr-4 pl-1.5 py-1.5 text-xs font-semibold text-[#2E5228] border border-[#547C50]/20 transition-all hover:bg-[#EFE4D1]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#547C50] text-[#FCF8F0]">
                  <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                </span>
                <span>Watch Welcome Message from Sudha</span>
              </button>
              <Link
                href="/india-yoga-classes"
                className="text-xs font-semibold text-[#547C50] hover:text-[#2E5228] underline underline-offset-4"
              >
                Looking for India Online &amp; Studio Batches? &rarr;
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              className="relative mx-auto max-w-xl lg:max-w-none"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[#547C50]/20 bg-[#F6EFE2] shadow-[0_30px_60px_-20px_rgba(46,82,40,0.22)]">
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
                    Holistic Wellness, Mindset &amp; Professional Growth
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. SHORT BRAND INTRODUCTION */}
      <section className="bg-[#FFFDF8] py-14 border-y border-[#547C50]/12">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <FadeInUp>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#547C50]">
              {BRAND_CONTACT.tagline}
            </p>
            <h2 className="font-display mt-3 text-3xl font-semibold text-[#1F291E] sm:text-4xl">
              An Integrated Platform for Body, Mind &amp; Personal Mastery
            </h2>
            <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#4D594B]">
              Founded by <strong>Sudha Agarwaal</strong>, Yoga with Suddha
              unites 15 years of dedicated work across holistic wellness, yoga
              and lifestyle coaching, mindset development, meditation and JCI
              national leadership training—serving international 1-to-1 clients,
              Indian yoga students and institutions alike.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {[
                "Holistic Wellness",
                "Yoga & Lifestyle Coaching",
                "Mindset & Personal Growth",
                "Meditation & Mindfulness",
                "Leadership & Professional Development",
                "Corporate & Institutional Training",
              ].map((area) => (
                <span
                  key={area}
                  className="rounded-full border border-[#547C50]/20 bg-[#FCF8F0] px-3.5 py-1.5 text-xs font-medium text-[#2E5228]"
                >
                  {area}
                </span>
              ))}
            </div>
          </FadeInUp>
        </div>
      </section>

      {/* 3. TRUST AND EXPERIENCE SECTION */}
      <section className="bg-[#F6EFE2] py-16 border-b border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST_HIGHLIGHTS.map((item) => (
              <div
                key={item.value}
                className="rounded-3xl border border-[#547C50]/15 bg-[#FFFDF8] p-6 shadow-sm"
              >
                <p className="font-display text-3xl font-semibold text-[#2E5228]">
                  {item.value}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#4D594B]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. THREE MAIN SERVICE DIVISIONS */}
      <section id="divisions" className="bg-[#FCF8F0] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
              Our Service Divisions
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold text-[#1F291E] sm:text-4xl lg:text-5xl">
              Three Dedicated Pathways Under Yoga with Suddha
            </h2>
            <p className="mt-3 text-base text-[#4D594B]">
              Alongside our India-based group yoga batches, explore the pathway
              designed for your current stage of wellness or growth.
            </p>
          </FadeInUp>

          <div className="mt-12 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {SERVICE_DIVISIONS.map((div) => (
              <div
                key={div.id}
                className="flex h-full flex-col rounded-[2rem] border border-[#547C50]/18 bg-[#FFFDF8] p-7 shadow-[0_14px_34px_-20px_rgba(46,82,40,0.22)] transition-all hover:-translate-y-1 hover:border-[#547C50]/45"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#547C50]">
                  {div.badge}
                </span>
                <h3 className="font-display mt-3 text-2xl font-semibold text-[#1F291E] sm:text-[1.7rem]">
                  {div.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4D594B]">
                  {div.description}
                </p>
                <Link
                  href={div.href}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#2E5228] hover:text-[#547C50]"
                >
                  <span>{div.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-3xl border border-[#547C50]/20 bg-[#F6EFE2] p-6 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                India Online &amp; Studio Batches
              </p>
              <h3 className="font-display mt-1 text-2xl font-semibold text-[#1F291E]">
                Joining Regular Yoga Classes in India?
              </h3>
              <p className="text-sm text-[#4D594B]">
                Explore morning, mid-morning and evening IST timings with
                monthly and multi-month plans.
              </p>
            </div>
            <Link
              href="/india-yoga-classes"
              className="mt-4 inline-flex shrink-0 items-center gap-2 rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228] sm:mt-0"
            >
              <span>View India Yoga Classes</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. THE SUDDHA 5-PILLAR WELLNESS METHOD */}
      <section className="bg-[#F6EFE2] py-20 sm:py-24 border-y border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
              Signature Methodology
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold text-[#1F291E] sm:text-4xl lg:text-5xl">
              The Suddha 5-Pillar Wellness Method
            </h2>
            <p className="mt-3 text-base text-[#4D594B]">
              True wellbeing emerges when your mindset, daily habits, physical
              movement, nourishment and breath work in alignment.
            </p>
          </FadeInUp>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {FIVE_PILLARS.map((pillar) => (
              <div
                key={pillar.number}
                className="flex flex-col rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] p-6 shadow-sm"
              >
                <span className="font-display text-3xl font-semibold text-[#547C50]/55">
                  {pillar.number}
                </span>
                <h3 className="font-display mt-3 text-2xl font-semibold text-[#1F291E]">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4D594B]">
                  {pillar.summary}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/approach"
              className="inline-flex items-center gap-2 rounded-full border border-[#547C50] px-6 py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0] transition-colors"
            >
              <Compass className="h-4 w-4" />
              <span>Explore My Approach in Detail</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. ABOUT SUDHA */}
      <section className="bg-[#FCF8F0] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-md lg:max-w-none">
                <div className="relative aspect-square overflow-hidden rounded-full border border-[#547C50]/20 bg-[#FFFDF8] p-2.5 shadow-[0_24px_48px_-20px_rgba(46,82,40,0.22)]">
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <Image
                      src={ABOUT_CONTENT.portraitImage}
                      alt={ABOUT_CONTENT.portraitAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-center"
                    />
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {ABOUT_CONTENT.practiceGallery.map((photo) => (
                    <div
                      key={photo.src}
                      className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#547C50]/15 bg-[#F6EFE2]"
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="180px"
                        className="object-cover object-center"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                About Sudha Agarwaal
              </span>
              <h2 className="font-display mt-4 text-3xl font-semibold text-[#1F291E] sm:text-4xl lg:text-[2.75rem]">
                {ABOUT_CONTENT.heading}
              </h2>
              <p className="mt-2 text-sm font-semibold text-[#547C50]">
                {ABOUT_CONTENT.subtitle}
              </p>

              <div className="mt-5 space-y-4 text-base leading-relaxed text-[#4D594B]">
                {ABOUT_CONTENT.paragraphs.slice(0, 3).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ABOUT_CONTENT.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-center gap-2.5 rounded-2xl border border-[#547C50]/15 bg-[#FFFDF8] px-4 py-3 text-sm font-semibold text-[#1F291E]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#547C50]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                >
                  <span>Read Full Story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/credentials"
                  className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/35 px-6 py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                >
                  <Award className="h-4 w-4" />
                  <span>View Qualifications</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FEATURED WELLNESS COACHING PROGRAMME */}
      <section className="bg-[#2E5228] py-20 text-[#FCF8F0] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-[#EAD9BA]/35 bg-[#FCF8F0]/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
                Featured International Programme
              </span>
              <h2 className="font-display mt-4 text-3xl font-semibold sm:text-4xl lg:text-5xl">
                {wellnessConfig.title}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#FCF8F0]/85">
                {wellnessConfig.subtitle}
              </p>

              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {wellnessConfig.includedPillars.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#FCF8F0]/90"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#EAD9BA]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[2rem] border border-[#EAD9BA]/30 bg-[#FCF8F0] p-7 text-[#1F291E] shadow-2xl">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                  Personalised 1-to-1 Coaching
                </p>
                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <span className="font-display text-4xl font-semibold text-[#2E5228]">
                    {formatMinorCurrency(wellnessConfig.priceUsdMinor, "USD")}
                  </span>
                  <span className="text-sm font-medium text-[#4D594B]">
                    /{" "}
                    {formatMinorCurrency(wellnessConfig.priceGbpMinor, "GBP")}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#4D594B]">
                  {wellnessConfig.isPriceEditableNote}
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openDiscoveryCall(
                        "Holistic Wellness & Lifestyle Coaching (1-to-1)"
                      )
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#547C50] px-6 py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Book a Free Discovery Call</span>
                  </button>
                  <Link
                    href="/wellness-coaching"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#547C50]/35 px-6 py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                  >
                    <span>See Full Programme Overview</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. PERSONAL GROWTH AND PROFESSIONAL TRAINING */}
      <section className="bg-[#F6EFE2] py-20 sm:py-24 border-b border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                JCI National Trainer of India
              </span>
              <h2 className="font-display mt-4 text-3xl font-semibold text-[#1F291E] sm:text-4xl">
                Personal Growth, Leadership &amp; Professional Training
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#4D594B] sm:text-base">
                As an awarded National Trainer of JCI India with 15 years of
                experience, Sudha facilitates over 30 proposed modules tailored
                for individuals, schools, colleges, companies and community
                groups—delivered online or on-site.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/training-workshops"
                  className="inline-flex items-center gap-2 rounded-full bg-[#547C50] px-6 py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                >
                  <Briefcase className="h-4 w-4" />
                  <span>Request a Training Proposal</span>
                </Link>
                <Link
                  href="/personal-growth"
                  className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/35 bg-[#FFFDF8] px-6 py-3.5 text-sm font-semibold text-[#2E5228] hover:bg-[#FCF8F0]"
                >
                  <span>Personal Growth</span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {TRAINING_CATEGORIES.slice(0, 6).map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-[#547C50]/15 bg-[#FFFDF8] p-5"
                >
                  <h3 className="font-display text-xl font-semibold text-[#2E5228]">
                    {cat.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#4D594B]">{cat.subtitle}</p>
                  <p className="mt-2.5 text-xs font-medium text-[#1F291E]">
                    {cat.modules.slice(0, 3).join(" • ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. SELECTED CREDENTIALS */}
      <section className="bg-[#FCF8F0] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
                Verified Qualifications
              </span>
              <h2 className="font-display mt-3 text-3xl font-semibold text-[#1F291E] sm:text-4xl">
                Professional Qualifications, Certifications &amp; Continuing
                Learning
              </h2>
            </div>
            <Link
              href="/credentials"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#547C50] px-5 py-2.5 text-sm font-semibold text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0] transition-colors"
            >
              <span>View All Certificates ({credentials.length})</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <CredentialsShowcase credentials={credentials} compactPreview />
        </div>
      </section>

      {/* 10. AUTHENTIC CLIENT TESTIMONIALS */}
      <TestimonialsSection testimonials={testimonials} />

      {/* 11. HOW THE COACHING PROCESS WORKS */}
      <section className="bg-[#FFFDF8] py-20 sm:py-24 border-y border-[#547C50]/12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
              Step by Step
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold text-[#1F291E] sm:text-4xl">
              How the Coaching Process Works
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {COACHING_PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-[#547C50]/15 bg-[#FCF8F0] p-6"
              >
                <span className="font-display text-3xl font-semibold text-[#547C50]">
                  {item.step}
                </span>
                <h3 className="font-display mt-3 text-2xl font-semibold text-[#1F291E]">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4D594B]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. FAQS */}
      <FaqSection faqs={faqs} />

      {/* 13. FINAL ENQUIRY AND BOOKING SECTION */}
      <section className="bg-[#2E5228] py-20 text-[#FCF8F0] sm:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#EAD9BA]/35 bg-[#FCF8F0]/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
            <HeartHandshake className="h-3.5 w-3.5" />
            <span>Begin Your Journey</span>
          </span>
          <h2 className="font-display mt-4 text-4xl font-semibold sm:text-5xl">
            Ready to Take the Next Step Towards Balance &amp; Strength?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#FCF8F0]/85">
            Book a complimentary timezone-aware discovery call, explore our
            programmes, or request a tailored corporate or institutional
            training proposal.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <button
              type="button"
              onClick={() => openDiscoveryCall()}
              className="inline-flex items-center gap-2 rounded-full bg-[#FCF8F0] px-7 py-3.5 text-sm font-semibold text-[#2E5228] hover:bg-[#EAD9BA]"
            >
              <Calendar className="h-4 w-4" />
              <span>Book a Discovery Call</span>
            </button>
            <button
              type="button"
              onClick={() => openBooking("holistic-wellness-coaching")}
              className="inline-flex items-center gap-2 rounded-full border border-[#FCF8F0]/45 px-7 py-3.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#FCF8F0]/10"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Enroll / Book Session</span>
            </button>
            <Link
              href="/training-workshops"
              className="inline-flex items-center gap-2 rounded-full border border-[#EAD9BA]/45 px-7 py-3.5 text-sm font-semibold text-[#EAD9BA] hover:bg-[#FCF8F0]/10"
            >
              <Users className="h-4 w-4" />
              <span>Enquire About Training</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Video Modal */}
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
