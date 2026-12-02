"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Video } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { FadeInUp } from "@/components/MotionWrapper";
import type { TestimonialItem } from "@/data/site-content";

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

export function TestimonialsSection({
  testimonials,
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const total = testimonials.length;
  const current = testimonials[activeIndex] ?? testimonials[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section id="testimonials" className="relative bg-[#FCF8F0] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInUp className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            Client Stories
          </span>
          <h2 className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1F291E] sm:text-4xl lg:text-5xl">
            Real People. Real Journeys. Real Transformation.
          </h2>
          <p className="mt-4 text-base text-[#4D594B]">
            Spaces reserved below for authentic written, photo, and video
            reflections from clients across the USA, UK, and Australia.
          </p>
        </FadeInUp>

        {/* Carousel Showcase */}
        <div className="mx-auto mt-12 max-w-4xl">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#547C50]/18 bg-[#FFFDF8] p-7 shadow-[0_24px_50px_-24px_rgba(46,82,40,0.22)] sm:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#547C50]/10 text-[#547C50]">
                    {current.mediaType === "video" ? (
                      <Video className="h-5 w-5" />
                    ) : (
                      <Quote className="h-5 w-5" />
                    )}
                  </div>
                  {current.isPlaceholder && (
                    <span className="rounded-full border border-[#C8A870]/55 bg-[#FCF8F0] px-3 py-1 text-xs font-medium text-[#7A5E2A]">
                      Editable Placeholder — Replace with Verified Client Story
                    </span>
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

                  {/* Carousel Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous testimonial"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#547C50]/25 bg-[#FCF8F0] text-[#2E5228] transition-colors hover:bg-[#547C50] hover:text-[#FCF8F0]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next testimonial"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#547C50]/25 bg-[#FCF8F0] text-[#2E5228] transition-colors hover:bg-[#547C50] hover:text-[#FCF8F0]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dots */}
          <div
            className="mt-5 flex justify-center gap-2"
            role="tablist"
            aria-label="Testimonial slides"
          >
            {testimonials.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`View testimonial ${idx + 1}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? "w-8 bg-[#547C50]"
                    : "w-2.5 bg-[#547C50]/25 hover:bg-[#547C50]/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
