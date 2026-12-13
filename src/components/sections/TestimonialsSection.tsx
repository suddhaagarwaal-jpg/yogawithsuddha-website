"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Play,
  Quote,
  ShieldCheck,
  Video,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FadeInUp } from "@/components/MotionWrapper";
import { BotanicalLineSvg, MagneticButton } from "@/components/motion/MotionPrimitives";
import { ABOUT_CONTENT, type TestimonialItem } from "@/data/site-content";

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
  isHomeSection?: boolean;
  onWatchWelcome?: () => void;
}

export function TestimonialsSection({
  testimonials,
  isHomeSection = false,
  onWatchWelcome,
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [inlinePlaying, setInlinePlaying] = useState(false);
  const HeadingTag = isHomeSection ? "h2" : "h1";

  if (testimonials.length === 0) {
    return (
      <section
        id="testimonials"
        className="relative border-t border-[#82927A]/18 bg-[#EDE8DD] py-20 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-6 shadow-[0_24px_60px_-28px_rgba(38,59,50,0.16)] sm:gap-10 sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/30 bg-[#F8F6F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#B69B65]" />
                <span>Client Video Stories &amp; Reflections</span>
              </span>
              <HeadingTag className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1D2722] sm:text-4xl">
                Real People.{" "}
                <span className="italic font-normal text-[#5B6D56]">
                  Real Journeys.
                </span>
              </HeadingTag>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5750] sm:text-base">
                Verified video reflections and written stories from 1-to-1
                coaching and group yoga participants are published exclusively
                with explicit client permission—never fabricated ratings or
                placeholder reviews.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <MagneticButton>
                  <button
                    type="button"
                    onClick={() => {
                      setInlinePlaying(false);
                      if (onWatchWelcome) {
                        onWatchWelcome();
                      } else {
                        setInlinePlaying(true);
                      }
                    }}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#263B32] px-6 py-3 text-sm font-semibold text-[#F8F6F0] shadow-sm transition-colors hover:bg-[#1B2B24]"
                  >
                    <Play className="h-4 w-4 fill-current text-[#B69B65]" />
                    <span>Watch Sudha&apos;s Welcome Video</span>
                  </button>
                </MagneticButton>
                {!isHomeSection && (
                  <>
                    <Link
                      href="/wellness-coaching"
                      className="rounded-full border border-[#82927A]/35 px-6 py-3 text-sm font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                    >
                      Explore Wellness Coaching
                    </Link>
                    <Link
                      href="/credentials"
                      className="rounded-full border border-[#82927A]/35 px-6 py-3 text-sm font-semibold text-[#263B32] hover:bg-[#EDE8DD]"
                    >
                      View Credentials
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Complete 9:16 Portrait Welcome Video Thumbnail & Inline Player */}
            <div className="flex flex-col items-center justify-center lg:col-span-5">
              <div className="relative mx-auto aspect-[9/16] w-full max-w-[240px] overflow-hidden rounded-[1.5rem] border border-[#B69B65]/45 bg-[#1B2B24] shadow-[0_22px_50px_-18px_rgba(38,59,50,0.34)] sm:max-w-[265px] lg:max-w-[280px]">
                {inlinePlaying ? (
                  <video
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                    poster={ABOUT_CONTENT.introVideo.posterSrc}
                    className="block h-full w-full bg-black object-contain"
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
                ) : (
                  <button
                    type="button"
                    onClick={() => setInlinePlaying(true)}
                    aria-label="Play Sudha's welcome video"
                    className="group relative block h-full w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B69B65]"
                  >
                    <Image
                      src={ABOUT_CONTENT.introVideo.posterSrc}
                      alt={ABOUT_CONTENT.introVideo.caption}
                      fill
                      sizes="(max-width: 640px) 240px, 280px"
                      className="object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#1B2B24]/30 via-transparent to-transparent"
                    />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#F8F6F0]/55 bg-[#263B32]/85 text-[#F8F6F0] shadow-xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-current text-[#B69B65]" />
                      </span>
                    </span>
                  </button>
                )}

                {onWatchWelcome && (
                  <button
                    type="button"
                    onClick={() => {
                      setInlinePlaying(false);
                      onWatchWelcome();
                    }}
                    aria-label="Open welcome video in popup"
                    className="absolute top-3 right-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F8F6F0]/35 bg-[#1B2B24]/75 text-[#F8F6F0] backdrop-blur-sm transition-colors hover:bg-[#263B32]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-3.5 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B6D56]">
                  Authentic Introduction
                </p>
                <p className="font-display mt-0.5 text-lg font-medium text-[#1D2722]">
                  {ABOUT_CONTENT.introVideo.caption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const total = testimonials.length;
  const safeIndex = activeIndex % total;
  const current = testimonials[safeIndex] ?? testimonials[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      id="testimonials"
      className="relative border-t border-[#82927A]/18 bg-[#EDE8DD] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInUp className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center mb-2">
            <BotanicalLineSvg variant="lotus" />
          </div>
          <span className="inline-block rounded-full border border-[#82927A]/30 bg-[#F8F6F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
            Client Video Testimonials &amp; Stories
          </span>
          <HeadingTag className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1D2722] sm:text-4xl lg:text-5xl">
            Real People.{" "}
            <span className="italic font-normal text-[#5B6D56]">
              Real Journeys.
            </span>
          </HeadingTag>
        </FadeInUp>

        <div className="mx-auto mt-12 max-w-4xl">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#82927A]/25 bg-[#FFFEFA] p-7 shadow-[0_24px_60px_-28px_rgba(38,59,50,0.18)] sm:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#82927A]/15 text-[#263B32]">
                    {current.mediaType === "video" ? (
                      <Video className="h-5 w-5" />
                    ) : (
                      <Quote className="h-5 w-5" />
                    )}
                  </div>
                  {total > 1 && (
                    <span className="text-xs font-medium tracking-widest text-[#4A5750]">
                      0{safeIndex + 1} / 0{total}
                    </span>
                  )}
                </div>

                {current.mediaType === "video" && current.mediaUrl && (
                  <div className="aspect-video overflow-hidden rounded-2xl border border-[#82927A]/20 bg-black">
                    <video
                      controls
                      playsInline
                      poster={current.posterUrl}
                      className="h-full w-full object-contain"
                    >
                      <source src={current.mediaUrl} />
                    </video>
                  </div>
                )}

                {current.mediaType === "image" && current.mediaUrl && (
                  <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-[#82927A]/20">
                    <Image
                      src={current.mediaUrl}
                      alt={current.clientName}
                      fill
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="object-cover"
                    />
                  </div>
                )}

                <blockquote className="font-display text-2xl font-normal leading-relaxed text-[#1D2722] sm:text-[1.75rem]">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#82927A]/18 pt-5">
                  <div>
                    <p className="text-base font-semibold text-[#263B32]">
                      {current.clientName}
                    </p>
                    <p className="text-xs text-[#4A5750]">
                      {current.location} • {current.programTaken}
                    </p>
                  </div>

                  {total > 1 && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5" role="tablist" aria-label="Select testimonial slide">
                        {testimonials.map((t, idx) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`View testimonial ${idx + 1}`}
                            className={`h-2 rounded-full transition-all duration-300 ${
                              idx === safeIndex
                                ? "w-6 bg-[#263B32]"
                                : "w-2 bg-[#82927A]/40 hover:bg-[#82927A]"
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handlePrev}
                          aria-label="Previous testimonial"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#82927A]/35 bg-[#F8F6F0] text-[#263B32] transition-colors hover:bg-[#263B32] hover:text-[#F8F6F0]"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={handleNext}
                          aria-label="Next testimonial"
                          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#82927A]/35 bg-[#F8F6F0] text-[#263B32] transition-colors hover:bg-[#263B32] hover:text-[#F8F6F0]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
