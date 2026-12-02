"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { FadeInUp } from "@/components/MotionWrapper";
import type { FaqItem } from "@/data/site-content";

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="relative bg-[#F6EFE2] py-20 sm:py-28 border-t border-[#547C50]/12"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <FadeInUp className="text-center">
          <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            Helpful Answers
          </span>
          <h2 className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1F291E] sm:text-4xl lg:text-5xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-4 text-base text-[#4D594B]">
            Everything you need to know before joining live online yoga and
            wellness coaching from anywhere in the world.
          </p>
        </FadeInUp>

        <div className="mt-12 space-y-3.5">
          {faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                  isOpen
                    ? "border-[#547C50]/40 bg-[#FFFDF8] shadow-sm"
                    : "border-[#547C50]/15 bg-[#FFFDF8]/85 hover:border-[#547C50]/30"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span className="text-base font-semibold text-[#1F291E] sm:text-lg">
                    {faq.question}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#547C50]/25 text-[#2E5228] transition-transform duration-300 ${
                      isOpen ? "rotate-45 bg-[#547C50] text-[#FCF8F0]" : ""
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#547C50]/10 px-5 pt-3 pb-5 text-sm leading-relaxed text-[#4D594B] sm:px-6 sm:text-base">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
