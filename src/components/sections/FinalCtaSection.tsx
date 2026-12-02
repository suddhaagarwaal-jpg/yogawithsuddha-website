"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { FadeInUp } from "@/components/MotionWrapper";

interface FinalCtaSectionProps {
  onOpenBooking: (programSlug?: string) => void;
}

export function FinalCtaSection({ onOpenBooking }: FinalCtaSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#2E5228] py-20 text-[#FCF8F0] sm:py-28">
      {/* Subtle animated organic glow */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.08, 1], opacity: [0.22, 0.34, 0.22] }
        }
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#C8A870]/30 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.06, 1], opacity: [0.18, 0.28, 0.18] }
        }
        transition={{
          duration: 11,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1.5,
        }}
        className="pointer-events-none absolute -bottom-24 left-0 h-96 w-96 rounded-full bg-[#547C50]/50 blur-3xl"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <FadeInUp>
          <span className="inline-block rounded-full border border-[#EAD9BA]/35 bg-[#FCF8F0]/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#EAD9BA]">
            Begin Today
          </span>
          <h2 className="font-display mt-5 text-4xl font-semibold leading-tight text-[#FCF8F0] sm:text-5xl lg:text-6xl">
            Your Health Deserves Your Attention.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#FCF8F0]/85 sm:text-lg">
            Take the first step towards a healthier and more balanced life.
            Let&apos;s begin your yoga journey together.
          </p>

          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#FCF8F0] px-8 py-4 text-sm font-semibold text-[#2E5228] shadow-[0_14px_30px_-10px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EAD9BA]"
            >
              <span>Book Your Session Today</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </FadeInUp>
      </div>
    </section>
  );
}
