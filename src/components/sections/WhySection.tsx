"use client";

import { HeartHandshake, Sparkles, Sun, Wind } from "lucide-react";
import {
  FadeInUp,
  StaggerContainer,
  StaggerItem,
} from "@/components/MotionWrapper";
import { WHY_BENEFITS } from "@/data/site-content";

const ICON_MAP = {
  Sparkles,
  Wind,
  Sun,
  HeartHandshake,
};

export function WhySection() {
  return (
    <section
      id="why-yoga"
      className="relative bg-[#F6EFE2] py-20 sm:py-28 border-y border-[#547C50]/12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeInUp className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full border border-[#547C50]/25 bg-[#FCF8F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            Why Yoga with Suddha
          </span>
          <h2 className="font-display mt-4 text-3xl font-semibold leading-tight text-[#1F291E] sm:text-4xl lg:text-5xl">
            Your Journey Towards a Healthier, Happier You
          </h2>
          <p className="mt-4 text-base text-[#4D594B] sm:text-lg">
            Thoughtfully structured online sessions designed for real life—helping
            you build consistency, calm and vitality at your own pace.
          </p>
        </FadeInUp>

        <StaggerContainer className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_BENEFITS.map((benefit, index) => {
            const Icon = ICON_MAP[benefit.iconName];
            return (
              <StaggerItem key={benefit.id}>
                <div className="group relative flex h-full flex-col rounded-3xl border border-[#547C50]/15 bg-[#FFFDF8] p-7 shadow-[0_12px_30px_-18px_rgba(46,82,40,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#547C50]/35 hover:shadow-[0_20px_40px_-18px_rgba(46,82,40,0.28)]">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#547C50]/10 text-[#2E5228] transition-colors duration-300 group-hover:bg-[#547C50] group-hover:text-[#FCF8F0]">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-display text-2xl font-medium text-[#547C50]/35">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="font-display mt-6 text-2xl font-semibold text-[#1F291E]">
                    {benefit.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4D594B]">
                    {benefit.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
