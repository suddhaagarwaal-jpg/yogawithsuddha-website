"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Video } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FadeInUp } from "@/components/MotionWrapper";
import type { TestimonialItem } from "@/data/site-content";

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
  isHomeSection?: boolean;
}

export function TestimonialsSection({
  testimonials,
  isHomeSection = false,
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const HeadingTag = isHomeSection ? "h2" : "h1";

  if (testimonials.length === 0) {
    return (
      <section
        id="testimonials"
        className="relative bg-[#F6EFE2] py-16 sm:py-20 border-t border-[#547C50]/12"
      >
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            Testimonials
          </span>
          <HeadingTag className="font-display mt-4 text-3xl font-semibold text-[#1F291E] sm:text-4xl">
            Real People. Real Journeys.
          </HeadingTag>
          <p className="mt-3 text-sm leading-relaxed text-[#4D594B] sm:text-base">
            Verified client stories and video reflections are published here
            with explicit client permission. No fabricated reviews or
            placeholder ratings are displayed.
          </p>
          {!isHomeSection && (
            <div className="mt-7 flex justify-center gap-3">
              <Link
                href="/wellness-coaching"
                className="rounded-full bg-[#547C50] px-6 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
              >
                Explore Wellness Coaching
              </Link>
              <Link
                href="/credentials"
                className="rounded-full border border-[#547C50]/35 px-6 py-3 text-sm font-semibold text-[#2E5228] hover:bg-[#FCF8F0]"
              >
                View Credentials
              </Link>
            </div>
          )}
        </div>
      </section>
    );
  }

  const total = testimonials.length;
  const current = testimonials[activeIndex % total] ?? testimonials[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section
      id="testimonials"
      className="relative bg-[#F6EFE2] py-20 sm:py-24 border-t border-[#547C50]/12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInUp className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            Testimonials
          </span>
          <HeadingTag className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1F291E] sm:text-4xl lg:text-5xl">
            Real People. Real Journeys.
          </HeadingTag>
        </FadeInUp>

        <div className="mx-auto mt-12 max-w-4xl">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#547C50]/18 bg-[#FFFDF8] p-7 shadow-lg sm:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col gap-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#547C50]/10 text-[#547C50]">
                  {current.mediaType === "video" ? (
                    <Video className="h-5 w-5" />
                  ) : (
                    <Quote className="h-5 w-5" />
                  )}
                </div>

                {current.mediaType === "video" && current.mediaUrl && (
                  <div className="overflow-hidden rounded-2xl border border-[#547C50]/15 bg-black aspect-video">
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
                  <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-[#547C50]/15">
                    <Image
                      src={current.mediaUrl}
                      alt={current.clientName}
                      fill
                      sizes="(max-width: 768px) 100vw, 768px"
                      className="object-cover"
                    />
                  </div>
                )}

                <blockquote className="font-display text-2xl font-normal leading-relaxed text-[#1F291E] sm:text-[1.75rem]">
                  &ldquo;{current.quote}&rdquo;
                </blockquote>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#547C50]/12 pt-5">
                  <div>
                    <p className="text-base font-semibold text-[#2E5228]">
                      {current.clientName}
                    </p>
                    <p className="text-xs text-[#4D594B]">
                      {current.location} • {current.programTaken}
                    </p>
                  </div>

                  {total > 1 && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous testimonial"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#547C50]/25 bg-[#FCF8F0] text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0]"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next testimonial"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#547C50]/25 bg-[#FCF8F0] text-[#2E5228] hover:bg-[#547C50] hover:text-[#FCF8F0]"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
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
