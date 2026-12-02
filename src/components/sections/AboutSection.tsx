"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { FadeInUp } from "@/components/MotionWrapper";
import { ABOUT_CONTENT } from "@/data/site-content";

interface AboutSectionProps {
  onOpenBooking: (programSlug?: string) => void;
}

export function AboutSection({ onOpenBooking }: AboutSectionProps) {
  return (
    <section id="about" className="relative bg-[#FCF8F0] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left: Branded Portrait + Real Practice Gallery */}
          <FadeInUp className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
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

              {/* Practice thumbnails strip from cohesive studio photos */}
              <div className="mt-6 grid grid-cols-3 gap-3">
                {ABOUT_CONTENT.practiceGallery.map((photo) => (
                  <div
                    key={photo.src}
                    className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#547C50]/15 bg-[#F6EFE2] shadow-sm"
                  >
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 768px) 33vw, 180px"
                      className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E3B1A]/75 to-transparent px-2 py-1.5">
                      <p className="text-[11px] font-medium text-[#FCF8F0]">
                        {photo.caption}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </FadeInUp>

          {/* Right: Story & Highlights */}
          <FadeInUp delay={0.12} className="lg:col-span-7">
            <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
              About Your Coach
            </span>
            <h2 className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1F291E] sm:text-4xl lg:text-[2.75rem]">
              {ABOUT_CONTENT.heading}
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#4D594B]">
              {ABOUT_CONTENT.paragraphs.map((paragraph, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? "font-medium text-[#1F291E] text-lg"
                      : undefined
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* 4 Key Pillars */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ABOUT_CONTENT.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 rounded-2xl border border-[#547C50]/15 bg-[#FFFDF8] px-4 py-3.5 shadow-sm"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#547C50]" />
                  <span className="text-sm font-semibold text-[#1F291E]">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onOpenBooking()}
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#547C50] px-7 py-3.5 text-sm font-semibold text-[#FCF8F0] shadow-[0_12px_24px_-8px_rgba(84,124,80,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2E5228]"
              >
                <span>{ABOUT_CONTENT.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </FadeInUp>
        </div>
      </div>
    </section>
  );
}
