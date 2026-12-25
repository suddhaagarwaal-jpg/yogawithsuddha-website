"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import Image from "next/image";
import { FadeInUp } from "@/components/MotionWrapper";

interface MeetSuddhaCollageProps {
  image1Url: string;
  image2Url: string | null;
}

function CollagePhoto({
  src,
  alt,
  sizes,
  position = "object-top",
}: {
  src: string;
  alt: string;
  sizes: string;
  position?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      width={864}
      height={1080}
      loading="lazy"
      sizes={sizes}
      unoptimized
      className={`block h-full w-full object-cover ${position}`}
    />
  );
}

/**
 * Responsive 4:5 two-image collage for the Homepage "Meet Suddha" section.
 * Falls back cleanly to a full-width single portrait when Image 2 is empty.
 */
export function MeetSuddhaCollage({
  image1Url,
  image2Url,
}: MeetSuddhaCollageProps) {
  const prefersReduced = useReducedMotion();
  const hasSecondary = Boolean(image2Url && image2Url.trim().length > 0);

  return (
    <FadeInUp className="w-full">
      <div
        className={`relative mx-auto w-full max-w-[420px] ${
          hasSecondary ? "pb-[8.5%] pr-[10%]" : ""
        }`}
      >
        {/* Main Portrait Image (4:5) */}
        <div
          className={`relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] border border-[#B69B65]/35 bg-[#EDE8DD] shadow-[0_24px_60px_-24px_rgba(38,59,50,0.24)] sm:rounded-[2rem]`}
          data-meet-image="primary"
        >
          <CollagePhoto
            src={image1Url}
            alt="Suddha Agarwaal standing calmly in white practice clothing"
            sizes="(max-width: 1024px) 92vw, 42vw"
          />

          {/* Floating Experience Pill */}
          <span className="pointer-events-none absolute top-3.5 left-3.5 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#82927A]/35 bg-[#EDE8DD]/95 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#263B32] shadow-[0_10px_28px_-8px_rgba(29,39,34,0.28)] backdrop-blur-sm sm:top-5 sm:left-5">
            <Sparkles className="h-3 w-3 shrink-0 text-[#B69B65]" />
            <span>15 Years Coaching Experience</span>
          </span>
        </div>

        {/* Overlapping Secondary Portrait Image (~45% of Main Image Width) */}
        {hasSecondary && image2Url && (
          <motion.div
            data-meet-image="secondary"
            animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
            transition={
              prefersReduced
                ? undefined
                : {
                    duration: 5.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            whileHover={prefersReduced ? undefined : { y: -5, scale: 1.015 }}
            className="absolute right-0 bottom-0 z-20 aspect-[4/3] w-[46%] overflow-hidden rounded-2xl border-[5px] border-white bg-[#EDE8DD] shadow-[0_22px_52px_-14px_rgba(29,39,34,0.34)] sm:rounded-[1.5rem] sm:border-[6px]"
          >
            <CollagePhoto
              src={image2Url}
              alt="Suddha Agarwaal practising a standing stretch in class"
              sizes="(max-width: 1024px) 42vw, 20vw"
              position="object-[center_38%]"
            />
          </motion.div>
        )}
      </div>
    </FadeInUp>
  );
}
