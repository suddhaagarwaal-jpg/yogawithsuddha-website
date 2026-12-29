"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  PhoneCall,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CountrySelector } from "@/components/CountrySelector";
import { FadeInUp } from "@/components/MotionWrapper";
import {
  AnimatedCounter,
  BotanicalLineSvg,
  HeroImageReveal,
  KineticPhilosophyTrack,
  KineticWord,
  MagneticButton,
  StaggerRevealGrid,
  TiltCard3D,
} from "@/components/motion/MotionPrimitives";
import { FaqSection } from "@/components/sections/FaqSection";
import { FreeDemoSection } from "@/components/sections/FreeDemoSection";
import { LocalReelVideo } from "@/components/sections/LocalReelVideo";
import { MeetSuddhaCollage } from "@/components/sections/MeetSuddhaCollage";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { useSiteModals } from "@/components/SiteShell";
import {
  ABOUT_CONTENT,
  BRAND_CONTACT,
  type CredentialItem,
  DEFAULT_MEET_SUDDHA_IMAGES,
  type FaqItem,
  FIVE_PILLARS,
  HERO_CONTENT,
  type MeetSuddhaImagesConfig,
  type TestimonialItem,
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
  credentials: CredentialItem[];
  meetSuddhaImages?: MeetSuddhaImagesConfig;
}

function toUsHomepageText(text: string): string {
  return text
    .replace(/\bPersonalised\b/g, "Personalized")
    .replace(/\bpersonalised\b/g, "personalized")
    .replace(/\bSpecialised\b/g, "Specialized")
    .replace(/\bspecialised\b/g, "specialized")
    .replace(/\bCustomised\b/g, "Customized")
    .replace(/\bcustomised\b/g, "customized")
    .replace(/\bOrganisations\b/g, "Organizations")
    .replace(/\borganisations\b/g, "organizations")
    .replace(/\bOrganisation\b/g, "Organization")
    .replace(/\borganisation\b/g, "organization")
    .replace(/\bProgrammes\b/g, "Programs")
    .replace(/\bprogrammes\b/g, "programs")
    .replace(/\bProgramme\b/g, "Program")
    .replace(/\bprogramme\b/g, "program")
    .replace(/\bEnquire\b/g, "Inquire")
    .replace(/\benquire\b/g, "inquire")
    .replace(/\bEnquiry\b/g, "Inquiry")
    .replace(/\benquiry\b/g, "inquiry")
    .replace(/\bEnrol\b/g, "Enroll")
    .replace(/\benrol\b/g, "enroll")
    .replace(/\bPractise\b/g, "Practice")
    .replace(/\bpractise\b/g, "practice")
    .replace(/\btimezones\b/g, "time zones")
    .replace(/\btimezone\b/g, "time zone");
}

const EXPERIENCE_COUNTERS = [
  {
    target: 15,
    suffix: "+",
    label: "Years of coaching & training experience in wellness and personal development",
  },
  {
    target: 312,
    suffix: " hrs",
    label: "Certified Yoga Teacher's Training Program (Therapeutic & Pranayama)",
  },
  {
    target: 20,
    suffix: " hrs",
    label: "Structured 1-to-1 Personal Coaching Program (Mon–Fri, 4 Weeks)",
  },
  {
    target: 30,
    suffix: "+",
    label: "Leadership, Mindset & Corporate Wellness Workshops (JCI National Trainer)",
  },
];

const BATCH_CITIES = [
  { city: "Dubai", timeZone: "Asia/Dubai" },
  { city: "London", timeZone: "Europe/London" },
  { city: "Sydney", timeZone: "Australia/Sydney" },
  { city: "New York", timeZone: "America/New_York" },
] as const;

// Static December equivalents for first paint; replaced on mount with
// equivalents computed for today, so daylight-saving shifts stay correct.
const BATCH_FALLBACK: Record<string, [string, string]> = {
  Dubai: ["5:30 AM", "9:30 AM"],
  London: ["1:30 AM", "5:30 AM"],
  Sydney: ["12:30 PM", "4:30 PM"],
  "New York": ["8:30 PM (previous evening)", "12:30 AM"],
};

function batchTimeIn(timeZone: string, istHour: number): string {
  // Today's batch instant: istHour:00 in Asia/Kolkata (UTC+5:30, no DST).
  const now = new Date();
  const istNow = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const utcMs =
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate(),
      istHour,
      0
    ) -
    5.5 * 60 * 60 * 1000;
  const instant = new Date(utcMs);
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(instant);
  const dayInCity = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
  const dayInIst = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(instant);
  if (dayInCity < dayInIst) return `${time} (previous evening)`;
  if (dayInCity > dayInIst) return `${time} (next day)`;
  return time;
}

let batchTimesCache: Record<string, [string, string]> | null = null;
function clientBatchTimes(): Record<string, [string, string]> {
  if (!batchTimesCache) {
    batchTimesCache = {};
    for (const { city, timeZone } of BATCH_CITIES) {
      batchTimesCache[city] = [
        batchTimeIn(timeZone, 7),
        batchTimeIn(timeZone, 11),
      ];
    }
  }
  return batchTimesCache;
}
const EMPTY_SUBSCRIBE = () => () => {};

function BatchTimeZoneStrip() {
  const times = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    clientBatchTimes,
    () => BATCH_FALLBACK
  );

  return (
    <div className="mt-10 rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-6 shadow-sm sm:p-8">
      <h3 className="font-display text-xl font-semibold text-[#1D2722] sm:text-2xl">
        Batch times in your city
      </h3>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5750]">
        Our live batches run at 7:00 AM and 11:00 AM India time (IST). Here
        is what that means where you are — times are approximate and shift by
        an hour when daylight-saving clocks change, so please confirm your
        local time when you register.
      </p>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {BATCH_CITIES.map(({ city }) => (
          <div
            key={city}
            className="rounded-2xl border border-[#82927A]/20 bg-[#F8F6F0] px-4 py-3.5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B6D56]">
              {city}
            </p>
            <p className="mt-1.5 text-sm text-[#263B32]">
              7:00 AM IST batch —{" "}
              <span className="font-semibold">{times[city][0]}</span>
            </p>
            <p className="mt-0.5 text-sm text-[#263B32]">
              11:00 AM IST batch —{" "}
              <span className="font-semibold">{times[city][1]}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomePlatform({
  faqs,
  catalog,
  testimonials,
  credentials,
  meetSuddhaImages = DEFAULT_MEET_SUDDHA_IMAGES,
}: HomePlatformProps) {
  const {
    selectedMarket,
    setSelectedMarket,
    openTrialBooking,
    openPrivateBooking,
    openDiscoveryCall,
  } = useSiteModals();
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    if (!videoOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVideoOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [videoOpen]);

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

  const featuredCredentials = credentials
    .filter((c) => !c.isEventPhoto)
    .slice(0, 6);

  const usFaqs = faqs.map((f) => ({
    ...f,
    question: toUsHomepageText(f.question),
    answer: toUsHomepageText(f.answer),
  }));

  return (
    <>
      {/* ====================================================================
          1. HERO SECTION (Kinetic Typography, Image Reveal, Gradient Aura)
         ==================================================================== */}
      <section className="relative overflow-x-clip bg-[#F8F6F0] pt-10 pb-16 sm:pt-14 sm:pb-24">
        {/* Animated Ambient Gradient Aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 h-[28rem] w-[28rem] rounded-full bg-gradient-to-br from-[#82927A]/18 via-[#B69B65]/14 to-transparent blur-3xl animate-gradient-aura" />
          <div className="absolute -bottom-24 -left-24 h-[24rem] w-[24rem] rounded-full bg-gradient-to-tr from-[#EDE8DD] via-[#B69B65]/12 to-transparent blur-3xl animate-gradient-aura" />
        </div>

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#82927A]/35 bg-[#EDE8DD] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#263B32]"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B69B65]" />
              <span>15 Years Coaching Experience • Live Online from India</span>
            </motion.span>

            <h1 className="font-display mt-5 text-[2.2rem] font-semibold leading-[1.08] tracking-tight text-[#1D2722] sm:text-5xl lg:text-[2.65rem] xl:text-[2.95rem]">
              <KineticWord delay={0.05}>Live Online Yoga.</KineticWord>
              <br />
              <KineticWord
                delay={0.18}
                className="italic font-normal text-[#5B6D56]"
              >
                Personal One-to-One Guidance.
              </KineticWord>
              <br />
              <KineticWord delay={0.32}>Start With a Trial Session.</KineticWord>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[#4A5750] sm:text-lg"
            >
              Gentle yoga for women 35+ — and everyone who wants to move
              with ease — live online from India, in your time zone.
              Personal 1:1 and small-group sessions with Suddha.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.38,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => openTrialBooking(selectedMarket)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-3.5 text-sm font-semibold text-[#F8F6F0] shadow-md transition-colors hover:bg-[#1B2B24]"
                >
                  <Calendar className="h-4 w-4 text-[#B69B65]" />
                  <span>Book a Trial Session</span>
                </button>
              </MagneticButton>

              <MagneticButton>
                <Link
                  href="#programs"
                  className="inline-flex items-center gap-2 rounded-full border border-[#B69B65]/60 bg-[#FFFEFA] px-6 py-3.5 text-sm font-semibold text-[#263B32] shadow-sm transition-colors hover:bg-[#EDE8DD]"
                >
                  <span>Explore Online Programs</span>
                  <ArrowRight className="h-4 w-4 text-[#82927A]" />
                </Link>
              </MagneticButton>
            </motion.div>

            <p className="mt-4 text-xs font-medium text-[#4A5750] sm:text-sm">
              Flexible timings for US, UK, Australia &amp; UAE time zones.
            </p>

            <a
              href={BRAND_CONTACT.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#263B32] underline-offset-4 hover:underline sm:text-sm"
              aria-label={`Rated ${BRAND_CONTACT.googleRating} out of 5 from ${BRAND_CONTACT.googleReviewCountLabel} Google reviews — read them on Google`}
            >
              <span className="flex items-center gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-[#B69B65] text-[#B69B65]"
                  />
                ))}
              </span>
              <span>
                {BRAND_CONTACT.googleRating} ·{" "}
                {BRAND_CONTACT.googleReviewCountLabel} Google reviews
              </span>
            </a>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.48 }}
              className="mt-6 flex flex-wrap items-center gap-5 border-t border-[#82927A]/20 pt-5"
            >
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] py-1.5 pr-4 pl-1.5 text-xs font-semibold text-[#263B32] transition-colors hover:bg-[#E4DDD0]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#263B32] text-[#F8F6F0]">
                  <Play className="ml-0.5 h-3 w-3 fill-current text-[#B69B65]" />
                </span>
                <span>Watch Welcome Message</span>
              </button>
            </motion.div>
          </div>

          <div className="lg:col-span-6">
            <HeroImageReveal>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-[#B69B65]/35 bg-[#EDE8DD] shadow-[0_28px_70px_-24px_rgba(38,59,50,0.28)] sm:aspect-[4/3]">
                <Image
                  src={HERO_CONTENT.heroImage}
                  alt={HERO_CONTENT.heroImageAlt}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 640px, 50vw"
                  className="object-cover object-top"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1B2B24]/65 via-transparent to-transparent"
                />
                <div className="absolute bottom-5 left-6 right-6 text-[#F8F6F0]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E2D4B7]">
                    {BRAND_CONTACT.founderName} • Yoga with Suddha
                  </p>
                  <p className="font-display text-lg font-medium sm:text-2xl">
                    Yoga Trainer | Life Coach | 15 Years Coaching Experience
                  </p>
                </div>
              </div>
            </HeroImageReveal>
          </div>
        </div>
      </section>

      <FreeDemoSection />

      {/* Scroll-Reactive Kinetic Philosophy Track */}
      <KineticPhilosophyTrack
        items={FIVE_PILLARS.map((p) => `${p.number}. ${p.title}`)}
      />

      {/* ====================================================================
          2. MEET SUDDHA — EXPERIENCE COUNTERS + PERSONAL INTRODUCTION
         ==================================================================== */}
      <section className="border-b border-[#82927A]/18 bg-[#EDE8DD] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <StaggerRevealGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {EXPERIENCE_COUNTERS.map((stat) => (
              <div
                key={stat.label}
                data-stagger-item
                className="premium-lift rounded-3xl border border-[#82927A]/20 bg-[#FFFEFA] p-6 shadow-sm"
              >
                <p className="font-display text-4xl font-semibold text-[#263B32]">
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                </p>
                <div className="mt-2 h-0.5 w-8 rounded-full bg-[#B69B65]/75" />
                <p className="mt-2.5 text-xs leading-relaxed text-[#4A5750] sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </StaggerRevealGrid>
        </div>
      </section>

      <section
        id="meet-sudha"
        className="overflow-x-clip bg-[#F8F6F0] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[9fr_11fr] lg:gap-12 xl:gap-14">
            {/* Left Column (~45%): Two-Image Overlapping 4:5 Portrait Collage */}
            <MeetSuddhaCollage
              image1Url={meetSuddhaImages.image1Url}
              image2Url={meetSuddhaImages.image2Url}
            />

            {/* Right Column (~55%): Short Intro, 2x2 Chips & Aligned CTAs */}
            <FadeInUp className="space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/30 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#263B32]">
                <span>MEET SUDDHA &bull; 15 YEARS COACHING EXPERIENCE</span>
              </span>

              <h2 className="font-display text-3xl font-semibold text-[#1D2722] sm:text-4xl lg:text-5xl">
                Meet Suddha Agarwaal
              </h2>

              <p className="text-sm font-semibold text-[#5B6D56] sm:text-base">
                Certified Yoga Trainer | Life Coach | JCI National Trainer of India
              </p>

              <p className="text-sm leading-relaxed text-[#4A5750]">
                312-hour yoga teacher training; certified soft-skills trainer
                with 15 years of training experience.
              </p>

              <p className="text-base leading-relaxed text-[#4A5750]">
                Hi, I&apos;m Suddha. I help adults aged 35 to 75 feel stronger,
                lighter and healthier through personalized online yoga and
                wellness coaching.
              </p>

              <p className="text-base leading-relaxed text-[#4A5750]">
                My 5-pillar method brings together Mindset, Lifestyle, Yoga,
                Diet and Breathwork in one simple plan made just for you. With
                15 years of coaching experience, I understand people from 17 to
                70 and make your journey simple and comfortable.
              </p>

              <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-2">
                {[
                  "15 Years Coaching Experience",
                  "Certified Yoga Trainer (312-Hour)",
                  "JCI National & International Trainer",
                  "5-Pillar Method for Ages 35 to 75",
                ].map((chip) => (
                  <div
                    key={chip}
                    className="flex items-center gap-2.5 rounded-2xl border border-[#82927A]/25 bg-[#FFFEFA] px-4 py-2.5 text-xs font-semibold text-[#263B32] shadow-xs"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B69B65]" />
                    <span>{chip}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3.5 pt-3">
                <MagneticButton>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-3 text-sm font-semibold text-[#F8F6F0] transition-colors hover:bg-[#1B2B24]"
                  >
                    <span>Read Suddha&apos;s Story</span>
                    <ArrowRight className="h-4 w-4 text-[#B69B65]" />
                  </Link>
                </MagneticButton>
                <MagneticButton>
                  <button
                    type="button"
                    onClick={() => openTrialBooking(selectedMarket)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/40 bg-[#FFFEFA] px-6 py-3 text-sm font-semibold text-[#263B32] transition-colors hover:bg-[#EDE8DD]"
                  >
                    <Calendar className="h-4 w-4 text-[#82927A]" />
                    <span>Book a Trial Session</span>
                  </button>
                </MagneticButton>
              </div>
            </FadeInUp>
          </div>
        </div>
      </section>

      {/* Meet Suddha on video + premium practice gallery */}
      <section className="bg-[#FFFEFA] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <FadeInUp className="lg:col-span-7">
              <span className="inline-block rounded-full border border-[#82927A]/30 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                Meet Suddha
              </span>
              <h2 className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1D2722] sm:text-4xl">
                A balanced approach,{" "}
                <span className="italic font-normal text-[#5B6D56]">
                  taught personally.
                </span>
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#4A5750]">
                Weight management is not about starving yourself. Suddha
                Agarwaal teaches a steadier way — consistent yoga, mindful
                eating habits, breathwork and lifestyle guidance, live online
                for students in India and around the world.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <MagneticButton>
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-3 text-sm font-semibold text-[#F8F6F0] transition-colors hover:bg-[#1B2B24]"
                  >
                    <Play className="h-4 w-4 fill-current text-[#B69B65]" />
                    <span>Watch Suddha&apos;s Welcome Video</span>
                  </button>
                </MagneticButton>
                <Link
                  href="https://instagram.com/yogawithsuddha"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#263B32] underline decoration-[#B69B65] decoration-2 underline-offset-4 hover:text-[#5B6D56]"
                >
                  @yogawithsuddha on Instagram
                </Link>
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    src: "/images/suddha-king-pigeon-original.jpg",
                    alt: "Suddha Agarwaal in an advanced seated yoga pose",
                    caption: "Flexibility & Focus", pos: "object-center",
                  },
                  {
                    src: "/images/yoga-community-group.jpg",
                    alt: "Suddha Agarwaal smiling outdoors with her yoga students",
                    caption: "Our Yoga Community", pos: "object-center",
                  },
                  {
                    src: "/images/suddha-tree-pose-yellow.jpg",
                    alt: "Suddha Agarwaal smiling in tree pose wearing yellow",
                    caption: "Balance & Joy", pos: "object-top",
                  },
                  {
                    src: "/images/suddha-stick-support-teaching.jpg",
                    alt: "Suddha Agarwaal personally assisting a student with stick support",
                    caption: "Personal Attention", pos: "object-[68%_center]",
                  },
                ].map((photo) => (
                  <figure
                    key={photo.src}
                    className="premium-lift group overflow-hidden rounded-3xl border border-[#82927A]/20 bg-[#EDE8DD] shadow-sm"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden">
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 50vw, 220px"
                        className={`object-cover ${photo.pos} transition-transform duration-500 group-hover:scale-[1.04]`}
                      />
                    </div>
                    <figcaption className="px-3 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[#263B32]">
                      {photo.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </FadeInUp>
            <div className="mx-auto w-full max-w-sm lg:col-span-5">
              <LocalReelVideo
                videoSrc="/videos/suddha-intro.mp4"
                posterSrc="/images/suddha-intro-frame.jpg"
                title="Meet Suddha Agarwaal"
                eyebrow="Meet Suddha Agarwaal"
                caption="A personal welcome from Suddha Agarwaal, in her own words."
              />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. FIVE PILLARS OF HOLISTIC WELLNESS (SVG Line Drawing + 3D Cards)
         ==================================================================== */}
      <section className="border-y border-[#82927A]/18 bg-[#EDE8DD] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="mx-auto max-w-2xl text-center">
            <div className="mb-2 flex justify-center">
              <BotanicalLineSvg variant="lotus" />
            </div>
            <span className="inline-block rounded-full border border-[#82927A]/30 bg-[#F8F6F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
              The Suddha 5-Pillar Wellness Method
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold text-[#1D2722] sm:text-4xl lg:text-5xl">
              Five Pillars of{" "}
              <span className="italic font-normal text-[#5B6D56]">
                Holistic Transformation
              </span>
            </h2>
            
          </FadeInUp>

          <StaggerRevealGrid className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
            {FIVE_PILLARS.map((pillar) => (
              <div key={pillar.number} data-stagger-item className="h-full">
                <TiltCard3D className="flex h-full flex-col rounded-[1.75rem] border border-[#82927A]/22 bg-[#FFFEFA] p-6 shadow-sm hover:border-[#B69B65]/60 hover:shadow-[0_18px_40px_-20px_rgba(38,59,50,0.22)]">
                  <span className="font-display text-4xl font-semibold text-[#B69B65]">
                    {pillar.number}
                  </span>
                  <h3 className="font-display mt-3 text-2xl font-semibold text-[#1D2722]">
                    {pillar.title}
                  </h3>
                  {/* <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4A5750]">
                    {pillar.summary}
                  </p> */}
                </TiltCard3D>
              </div>
            ))}
          </StaggerRevealGrid>

          <FadeInUp className="mx-auto mt-10 max-w-4xl">
            <figure className="premium-media overflow-hidden rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] shadow-sm">
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image
                  src="/images/community-healthy-food.jpg"
                  alt="Suddha Agarwaal sharing a healthy meal outdoors with her students"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-cover object-[center_38%]"
                />
              </div>
              <figcaption className="px-5 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#263B32]">
                Lifestyle &amp; Food — healthy habits, shared together
              </figcaption>
            </figure>
          </FadeInUp>

          {/* <div className="mt-10 text-center">
            <Link
              href="/approach"
              className="inline-flex items-center gap-2 rounded-full border border-[#263B32]/30 bg-[#FFFEFA] px-6 py-3 text-sm font-semibold text-[#263B32] transition-colors hover:bg-[#263B32] hover:text-[#F8F6F0]"
            >
              <Compass className="h-4 w-4 text-[#B69B65]" />
              <span>Explore My Holistic Approach</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div> */}
        </div>
      </section>

      {/* ====================================================================
          4. PERSONALISED TRANSFORMATION PROCESS (SVG Connector + Stagger)
         ==================================================================== */}
      {/* <section className="bg-[#F8F6F0] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInUp className="mx-auto max-w-2xl text-center">
            <span className="inline-block rounded-full border border-[#82927A]/30 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
              Personalized Transformation Process
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold text-[#1D2722] sm:text-4xl lg:text-5xl">
              How Your Coaching Journey Works
            </h2>
          </FadeInUp>

          <div className="mt-8 hidden lg:block">
            <BotanicalLineSvg variant="process" />
          </div>

          <StaggerRevealGrid className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-4 lg:grid-cols-4">
            {COACHING_PROCESS_STEPS.map((s) => (
              <div key={s.step} data-stagger-item className="h-full">
                <TiltCard3D className="flex h-full flex-col rounded-3xl border border-[#82927A]/22 bg-[#FFFEFA] p-6 shadow-sm hover:border-[#B69B65]/55">
                  <span className="font-display text-3xl font-semibold text-[#B69B65]">
                    {s.step}
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#1D2722]">
                    {toUsHomepageText(s.title)}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4A5750]">
                    {toUsHomepageText(s.description)}
                  </p>
                </TiltCard3D>
              </div>
            ))}
          </StaggerRevealGrid>
        </div>
      </section> */}

      {/* ====================================================================
          5. COACHING PROGRAMS, PRICING & THREE SERVICE DIVISIONS
         ==================================================================== */}
      <section
        id="programs"
        className="border-y border-[#82927A]/18 bg-[#EDE8DD] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                Transparent Country Pricing
              </span>
              <h2 className="font-display mt-2 text-3xl font-semibold text-[#1D2722] sm:text-4xl lg:text-5xl">
                Coaching Programs &amp; Pricing ({market.label})
              </h2>
            </div>
            <CountrySelector
              value={selectedMarket}
              onChange={setSelectedMarket}
            />
          </div>

          <StaggerRevealGrid className="mt-10 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {/* Card 1: 60-Min Paid Introductory Trial OR India Consultation */}
            {!isIndia ? (
              <div data-stagger-item className="h-full">
                <TiltCard3D className="flex h-full flex-col rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-7 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5B6D56]">
                    One-Time 60-Minute Session (USA, UK, AU, UAE)
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#1D2722]">
                    Introductory Session with Suddha
                  </h3>
                  <p className="font-display mt-4 text-4xl font-semibold text-[#263B32]">
                    {formatFixedPrice(trialPrice, market.currency)}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4A5750]">
                    {toUsHomepageText(catalog.trialSession.description)} Credited
                    in full if you enroll in the 20-hour program within{" "}
                    {catalog.trialSession.creditWindowDays} calendar days.
                  </p>
                  <div className="mt-6">
                    <MagneticButton className="w-full">
                      <button
                        type="button"
                        onClick={() => openTrialBooking(selectedMarket)}
                        className="w-full rounded-full border border-[#263B32] bg-transparent py-3 text-sm font-semibold text-[#263B32] transition-colors hover:bg-[#263B32] hover:text-[#F8F6F0]"
                      >
                        Book a Trial Session
                      </button>
                    </MagneticButton>
                  </div>
                </TiltCard3D>
              </div>
            ) : (
              <div data-stagger-item className="h-full">
                <TiltCard3D className="flex h-full flex-col rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-7 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5B6D56]">
                    India Clients • Personal Inquiry
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[#1D2722]">
                    Personal Consultation &amp; Guidance
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4A5750]">
                    The paid 60-minute introductory trial is exclusively for
                    USA, UK, Australia and UAE residents. Clients in India can
                    join our daily online/studio yoga batches or book a Free
                    Discovery Call directly.
                  </p>
                  <div className="mt-6">
                    <MagneticButton className="w-full">
                      <Link
                        href="/contact"
                        className="inline-flex w-full items-center justify-center rounded-full border border-[#263B32] py-3 text-sm font-semibold text-[#263B32] transition-colors hover:bg-[#263B32] hover:text-[#F8F6F0]"
                      >
                        Contact Suddha Directly
                      </Link>
                    </MagneticButton>
                  </div>
                </TiltCard3D>
              </div>
            )}

            {/* Card 2: 20-Hour Personal Coaching (Forest Green Luxury Highlight) */}
            <div data-stagger-item className="h-full">
              <TiltCard3D className="flex h-full flex-col rounded-[2rem] border border-[#B69B65]/60 bg-[#263B32] p-7 text-[#F8F6F0] shadow-[0_28px_60px_-24px_rgba(38,59,50,0.45)]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#B69B65]">
                  Flagship 1-to-1 Coaching • 4 Weeks
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold">
                  {toUsHomepageText(catalog.privateCoaching.title)}
                </h3>
                <p className="font-display mt-4 text-4xl font-semibold text-[#E2D4B7]">
                  {formatFixedPrice(privatePrice, market.currency)}
                </p>
                <p className="mt-1 text-xs text-[#E2D4B7]">
                  {catalog.privateCoaching.totalSessions} sessions ×{" "}
                  {catalog.privateCoaching.sessionDurationMin} min (Mon–Fri)
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#F8F6F0]/88">
                  Personalized online one-to-one coaching built on the 5-Pillar
                  Wellness Method. Trial fee credited within 7 days.
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <MagneticButton className="w-full">
                    <button
                      type="button"
                      onClick={() => openPrivateBooking(selectedMarket)}
                      className="w-full rounded-full bg-[#F8F6F0] py-3 text-sm font-semibold text-[#263B32] transition-colors hover:bg-[#E2D4B7]"
                    >
                      Enroll in 20-Hour Program
                    </button>
                  </MagneticButton>
                  <Link
                    href="/wellness-coaching"
                    className="text-center text-xs text-[#E2D4B7] underline underline-offset-4 hover:text-[#F8F6F0]"
                  >
                    View Program Details
                  </Link>
                </div>
              </TiltCard3D>
            </div>

            {/* Card 3: Live Group Yoga */}
            <div data-stagger-item className="h-full">
              <TiltCard3D className="flex h-full flex-col rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-7 shadow-sm">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5B6D56]">
                  {isIndia ? "India Online & Studio" : "Live Online Group Yoga"}
                </span>
                <h3 className="font-display mt-2 text-2xl font-semibold text-[#1D2722]">
                  {isIndia
                    ? "India Group Yoga Batches"
                    : "International Live Group Yoga"}
                </h3>
                <div className="mt-4 flex items-baseline gap-4">
                  <div>
                    <p className="text-[11px] uppercase text-[#4A5750]">
                      {isIndia ? "Offline 1 Month" : "1 Month"}
                    </p>
                    <p className="font-display text-3xl font-semibold text-[#263B32]">
                      {formatFixedPrice(group1m, market.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-[#4A5750]">
                      3 Months
                    </p>
                    <p className="font-display text-3xl font-semibold text-[#263B32]">
                      {formatFixedPrice(group3m, market.currency)}
                    </p>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4A5750]">
                  60-minute fixed IST batches (7:00 AM &amp; 11:00 AM IST).{" "}
                  {isIndia
                    ? "Includes 7 AM Unisex and 11 AM Female-Only batches."
                    : "Displayed in your local time zone on registration."}
                </p>
                {!isIndia && (
                  <p className="mt-2 rounded-2xl bg-[#EDE8DD] px-4 py-3 text-xs leading-relaxed text-[#263B32]">
                    See both batch times in Dubai, London, Sydney and New
                    York time just below.
                  </p>
                )}
                <div className="mt-6">
                  <MagneticButton className="w-full">
                    <Link
                      href={isIndia ? "/india-yoga-classes" : "/wellness-coaching"}
                      className="inline-flex w-full items-center justify-center rounded-full border border-[#263B32] py-3 text-sm font-semibold text-[#263B32] transition-colors hover:bg-[#263B32] hover:text-[#F8F6F0]"
                    >
                      {isIndia ? "View India Batches" : "Join International Group"}
                    </Link>
                  </MagneticButton>
                </div>
              </TiltCard3D>
            </div>
          </StaggerRevealGrid>

          <BatchTimeZoneStrip />

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              {
                src: "/images/class-strength-wide.jpg",
                alt: "A large group of women practising breathwork together in Suddha Agarwaal's Ahmedabad class",
                caption: "Ahmedabad Studio Batch", pos: "object-center",
              },
              {
                src: "/images/yoga-community-group.jpg",
                alt: "Suddha Agarwaal smiling with her women students",
                caption: "11 AM Ladies Batch", pos: "object-[center_30%]",
              },
              {
                src: "/images/suddha-assisting-student.jpg",
                alt: "Suddha Agarwaal giving hands-on personal attention to a student",
                caption: "Personal 1-to-1 Attention", pos: "object-[center_35%]",
              },
            ].map((photo) => (
              <figure
                key={photo.src}
                className="premium-lift group overflow-hidden rounded-3xl border border-[#82927A]/20 bg-[#FFFEFA] shadow-sm"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className={`object-cover ${photo.pos} transition-transform duration-500 group-hover:scale-[1.04]`}
                  />
                </div>
                <figcaption className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-[#263B32]">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Compact Three Service Divisions Row */}
          {/* <div className="mt-16 border-t border-[#82927A]/20 pt-12">
            <h3 className="font-display text-2xl font-semibold text-[#1D2722] sm:text-3xl">
              Specialized Coaching &amp; Training Divisions
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {SERVICE_DIVISIONS.map((div) => (
                <div
                  key={div.id}
                  className="flex flex-col rounded-3xl border border-[#82927A]/22 bg-[#FFFEFA] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#B69B65]/55 hover:shadow-md"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6D56]">
                    {div.badge}
                  </span>
                  <h4 className="font-display mt-2 text-2xl font-semibold text-[#1D2722]">
                    {div.title}
                  </h4>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4A5750]">
                    {toUsHomepageText(div.description)}
                  </p>
                  <Link
                    href={div.href}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#263B32] hover:text-[#5B6D56]"
                  >
                    <span>{div.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4 text-[#B69B65]" />
                  </Link>
                </div>
              ))}
            </div>
          </div> */}
        </div>
      </section>

      {/* ====================================================================
          6. CLIENT VIDEO TESTIMONIALS & STORIES (Carousel + Welcome Film)
         ==================================================================== */}
      <TestimonialsSection
        testimonials={testimonials}
        isHomeSection
        onWatchWelcome={() => setVideoOpen(true)}
      />

      {/* ====================================================================
          7. CERTIFICATIONS & PROFESSIONAL CREDENTIALS SUMMARY
         ==================================================================== */}
      <section className="bg-[#F8F6F0] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/30 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                <Award className="h-3.5 w-3.5 text-[#B69B65]" />
                <span>Verified Qualifications</span>
              </span>
              <h2 className="font-display mt-4 text-3xl font-semibold text-[#1D2722] sm:text-4xl lg:text-5xl">
                Certifications &amp; Professional Credentials
              </h2>
              <p className="mt-3 text-base text-[#4A5750]">
                312-hour yoga teacher training, JCI India national trainer
                recognition, and certified soft-skills training with 15 years
                of training experience.
              </p>
            </div>

            <MagneticButton>
              <Link
                href="/credentials"
                className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-3 text-sm font-semibold text-[#F8F6F0] shadow-sm transition-colors hover:bg-[#1B2B24]"
              >
                <ShieldCheck className="h-4 w-4 text-[#B69B65]" />
                <span>View All Certificates</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>
          </div>

          <StaggerRevealGrid className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {featuredCredentials.map((cred) => (
              <div
                key={cred.id}
                data-stagger-item
                className="flex flex-col rounded-3xl border border-[#82927A]/22 bg-[#EDE8DD]/55 p-6 transition-colors hover:border-[#B69B65]/60 hover:bg-[#FFFEFA]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B6D56]">
                    {cred.dateLabel}
                  </span>
                  <Award className="h-4 w-4 shrink-0 text-[#B69B65]" />
                </div>
                <h3 className="font-display mt-2 text-xl font-semibold text-[#1D2722]">
                  {toUsHomepageText(cred.title)}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#263B32]">
                  {toUsHomepageText(cred.issuer)}
                </p>
                <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[#4A5750] sm:text-sm">
                  {toUsHomepageText(cred.description)}
                </p>
              </div>
            ))}
          </StaggerRevealGrid>
        </div>
      </section>

      {/* FAQs */}
      <FaqSection faqs={usFaqs} />

      {/* ====================================================================
          8. FINAL CONSULTATION BOOKING SECTION (Animated Gradient Band)
         ==================================================================== */}
      <section className="relative overflow-hidden bg-[#263B32] py-20 text-[#F8F6F0] sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-gradient-to-br from-[#B69B65]/25 via-[#82927A]/20 to-transparent blur-3xl animate-gradient-aura" />
          <div className="absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-gradient-to-tl from-[#82927A]/25 via-[#B69B65]/15 to-transparent blur-3xl animate-gradient-aura" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mb-4 flex justify-center opacity-80">
            <BotanicalLineSvg variant="lotus" />
          </div>
          <h2 className="font-display text-4xl font-semibold sm:text-5xl">
            Begin With Clarity &amp; Personal Attention
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#F8F6F0]/85">
            Schedule your 60-minute introductory trial session in your local
            time zone, or book a Free Discovery Call.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3.5">
            <MagneticButton>
              <button
                type="button"
                onClick={() => openTrialBooking(selectedMarket)}
                className="inline-flex items-center gap-2 rounded-full bg-[#F8F6F0] px-7 py-3.5 text-sm font-semibold text-[#263B32] shadow-lg transition-colors hover:bg-[#E2D4B7]"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Trial Session</span>
              </button>
            </MagneticButton>
            <MagneticButton>
              <button
                type="button"
                onClick={() => openDiscoveryCall("Personal Consultation")}
                className="inline-flex items-center gap-2 rounded-full border border-[#B69B65]/65 px-7 py-3.5 text-sm font-semibold text-[#E2D4B7] transition-colors hover:bg-[#F8F6F0]/10"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Book a Free Discovery Call</span>
              </button>
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* Welcome Video Modal (Portrait 9:16 Centered, Uncropped) */}
      {videoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Welcome message from Suddha Agarwaal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2B24]/82 p-4 backdrop-blur-sm sm:p-6 md:p-8"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="relative mx-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-[432px] flex-col items-center rounded-[2rem] border border-[#B69B65]/45 bg-[#F8F6F0] p-4 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.55)] sm:max-h-[calc(100dvh-3rem)] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex w-full items-center justify-between gap-4 border-b border-[#82927A]/18 pb-3 sm:pb-4">
              <p className="font-display text-base font-semibold leading-snug text-[#263B32] sm:text-xl">
                {ABOUT_CONTENT.introVideo.caption}
              </p>
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                aria-label="Close video"
                className="shrink-0 rounded-full border border-[#82927A]/25 p-2 text-[#4A5750] transition-colors hover:bg-[#EDE8DD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3 flex w-full items-center justify-center sm:mt-4">
              <div className="relative mx-auto aspect-[9/16] w-[min(100%,calc((100dvh-11rem)*9/16),360px)] overflow-hidden rounded-2xl border border-[#82927A]/25 bg-black shadow-lg">
                <video
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  poster={ABOUT_CONTENT.introVideo.posterSrc}
                  className="block h-full w-full object-contain"
                >
                  <source
                    src={ABOUT_CONTENT.introVideo.mp4Src}
                    type="video/mp4"
                  />
                  <source
                    src={ABOUT_CONTENT.introVideo.movSrc}
                    type="video/quicktime"
                  />
                </video>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
