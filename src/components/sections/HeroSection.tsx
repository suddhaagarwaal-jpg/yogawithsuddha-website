"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Calendar, Globe, Play, Sparkles, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { ABOUT_CONTENT, HERO_CONTENT } from "@/data/site-content";

interface HeroSectionProps {
  onOpenBooking: (programSlug?: string) => void;
}

export function HeroSection({ onOpenBooking }: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-[92vh] overflow-hidden bg-[#FCF8F0] pt-24 pb-16 sm:pt-28 sm:pb-24"
    >
      {/* Subtle botanical radial atmosphere derived from logo colors */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#547C50]/10 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-[28rem] w-[28rem] rounded-full bg-[#C8A870]/16 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-[#547C50]/8 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column: Headline & Conversion CTAs */}
        <div className="lg:col-span-6 xl:col-span-6">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#547C50]/25 bg-[#F6EFE2]/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#2E5228]"
          >
            <Globe className="h-3.5 w-3.5 text-[#547C50]" />
            <span>Live Online Coaching • USA • UK • Australia</span>
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-[#1F291E] sm:text-5xl lg:text-[3.65rem]"
          >
            Transform Your Health.{" "}
            <span className="text-[#547C50] italic font-normal">
              Reconnect With Yourself.
            </span>
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#4D594B] sm:text-lg"
          >
            {HERO_CONTENT.subheadline}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24 }}
            className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <a
              href="#programs"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#547C50] px-7 py-3.5 text-sm font-semibold text-[#FCF8F0] shadow-[0_12px_24px_-8px_rgba(84,124,80,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2E5228]"
            >
              <Sparkles className="h-4 w-4" />
              <span>{HERO_CONTENT.primaryCta}</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#547C50]/35 bg-[#FFFDF8] px-7 py-3.5 text-sm font-semibold text-[#2E5228] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#2E5228] hover:bg-[#F6EFE2]"
            >
              <Calendar className="h-4 w-4 text-[#547C50]" />
              <span>{HERO_CONTENT.secondaryCta}</span>
            </button>
          </motion.div>

          {/* Trust Row + Welcome Video Trigger */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.34 }}
            className="mt-10 flex flex-wrap items-center gap-6 border-t border-[#547C50]/15 pt-6"
          >
            <div>
              <p className="font-display text-2xl font-semibold text-[#2E5228]">
                10+ Years
              </p>
              <p className="text-xs font-medium text-[#4D594B]">
                Yoga &amp; Coaching Experience
              </p>
            </div>
            <div className="h-8 w-px bg-[#547C50]/20" aria-hidden="true" />
            <div>
              <p className="font-display text-2xl font-semibold text-[#2E5228]">
                Ages 35–70
              </p>
              <p className="text-xs font-medium text-[#4D594B]">
                Personalised, Gentle &amp; Mindful
              </p>
            </div>
            <div className="h-8 w-px bg-[#547C50]/20" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setVideoOpen(true)}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#F6EFE2] pr-4 pl-1.5 py-1.5 text-xs font-semibold text-[#2E5228] border border-[#547C50]/20 transition-all hover:bg-[#EFE4D1]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#547C50] text-[#FCF8F0] transition-transform group-hover:scale-105">
                <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
              </span>
              <span>Meet Suddha (Video)</span>
            </button>
          </motion.div>
        </div>

        {/* Right Column: Uploaded Studio Photography Composition */}
        <div className="relative lg:col-span-6 xl:col-span-6">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto max-w-lg lg:max-w-none"
          >
            {/* Primary Hero Image Frame (4:3 matches 1200x896 studio photography) */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-[#547C50]/20 bg-[#F6EFE2] shadow-[0_30px_60px_-20px_rgba(46,82,40,0.22)]">
              <motion.div
                style={prefersReduced ? undefined : { y: imageY }}
                className="relative h-[104%] w-full -top-[2%]"
              >
                <Image
                  src={HERO_CONTENT.heroImage}
                  alt={HERO_CONTENT.heroImageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
              </motion.div>
              {/* Soft botanical gradient overlay for calm cohesion */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E3B1A]/60 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between text-[#FCF8F0] sm:bottom-5 sm:left-6 sm:right-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
                    Yoga with Suddha
                  </p>
                  <p className="font-display text-lg font-medium sm:text-2xl">
                    Mindful Movement, Breath &amp; Stillness
                  </p>
                </div>
              </div>
            </div>

            {/* Floating Branded Coaching Card */}
            <motion.div
              animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="hidden sm:flex items-center gap-3.5 rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8]/95 p-3 pr-5 shadow-[0_18px_36px_-12px_rgba(30,59,26,0.22)] backdrop-blur-md sm:absolute sm:-bottom-6 sm:-left-6"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#547C50]/30 bg-[#FCF8F0]">
                <Image
                  src="/images/logo.jpg"
                  alt="Yoga with Suddha emblem"
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#547C50]">
                  Personalised Guidance
                </p>
                <p className="text-sm font-semibold text-[#1F291E]">
                  Suddha Agarwaal
                </p>
                <p className="text-xs text-[#4D594B]">
                  Yoga Trainer &amp; Life Coach
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="mt-14 flex justify-center">
        <a
          href="#why-yoga"
          aria-label="Scroll down to discover why Yoga with Suddha"
          className="inline-flex flex-col items-center gap-1.5 text-xs font-medium tracking-widest uppercase text-[#547C50] transition-opacity hover:opacity-75"
        >
          <span>Scroll</span>
          <motion.span
            animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="h-4 w-4" />
          </motion.span>
        </a>
      </div>

      {/* Video Modal for Suddha's Intro Video */}
      {videoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Welcome message from Suddha Agarwaal"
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
                className="rounded-full p-1.5 text-[#4D594B] hover:bg-[#F6EFE2] hover:text-[#1F291E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-hidden rounded-2xl bg-black aspect-[9/16] max-h-[72vh] mx-auto">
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
                Your browser does not support HTML5 video playback.
              </video>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
