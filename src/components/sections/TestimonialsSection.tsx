"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Play,
  Quote,
  ShieldCheck,
  Star,
  Video,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { FadeInUp } from "@/components/MotionWrapper";
import {
  BotanicalLineSvg,
  MagneticButton,
} from "@/components/motion/MotionPrimitives";
import { LocalReelVideo } from "@/components/sections/LocalReelVideo";
import { ABOUT_CONTENT, BRAND_CONTACT, type TestimonialItem } from "@/data/site-content";

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
  isHomeSection?: boolean;
  onWatchWelcome?: () => void;
}

const EMPTY_SUBSCRIBE = () => () => {};
function useIsClient() {
  return useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );
}

export function TestimonialsSection({
  testimonials,
  isHomeSection = false,
  onWatchWelcome,
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [inlinePlaying, setInlinePlaying] = useState(false);

  // Full-screen video popup state
  const [popupVideoUrl, setPopupVideoUrl] = useState<string | null>(null);
  const [popupOriginOffset, setPopupOriginOffset] = useState({ x: 0, y: 0 });
  const popupVideoRef = useRef<HTMLVideoElement>(null);

  const isClient = useIsClient();
  const prefersReduced = useReducedMotion();
  const HeadingTag = isHomeSection ? "h2" : "h1";

  const closePopup = useCallback(() => {
    if (popupVideoRef.current) {
      popupVideoRef.current.pause();
      popupVideoRef.current.currentTime = 0;
    }
    setPopupVideoUrl(null);
  }, []);

  const openPopupFromThumb = useCallback(
    (videoUrl: string, triggerEl: HTMLElement | null) => {
      if (triggerEl && typeof window !== "undefined") {
        const rect = triggerEl.getBoundingClientRect();
        const thumbCenterX = rect.left + rect.width / 2;
        const thumbCenterY = rect.top + rect.height / 2;
        setPopupOriginOffset({
          x: Math.round(thumbCenterX - window.innerWidth / 2),
          y: Math.round(thumbCenterY - window.innerHeight / 2),
        });
      } else {
        setPopupOriginOffset({ x: 0, y: 0 });
      }
      setPopupVideoUrl(videoUrl);
    },
    []
  );

  // Lock page scrolling and bind Escape key while video popup is open
  useEffect(() => {
    if (!popupVideoUrl) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKeyDown);

    // Trigger playback programmatically once modal opens (unmuted user-initiated click)
    const raf = window.requestAnimationFrame(() => {
      const vid = popupVideoRef.current;
      if (vid) {
        vid.muted = false;
        void vid.play().catch(() => {});
      }
    });

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [popupVideoUrl, closePopup]);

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
                    <span>Watch Suddha&apos;s Welcome Video</span>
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
                    aria-label="Play Suddha's welcome video"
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
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <InstagramStudentWords compact={isHomeSection} />
        </div>
      </section>
    );
  }

  const total = testimonials.length;
  const safeIndex = activeIndex % total;
  const current = testimonials[safeIndex] ?? testimonials[0];
  const hasVideo = current.mediaType === "video" && Boolean(current.mediaUrl);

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
          <div className="mb-2 flex justify-center">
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
                <div
                  className={
                    hasVideo
                      ? "flex flex-col gap-7 md:flex-row md:items-center md:justify-between md:gap-10"
                      : "w-full space-y-6"
                  }
                >
                  {/* Left Side (or Full Width when no video): Text & Quote */}
                  <div className="min-w-0 flex-1 space-y-5">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#82927A]/15 text-[#263B32]">
                        {hasVideo ? (
                          <Video className="h-5 w-5" />
                        ) : (
                          <Quote className="h-5 w-5" />
                        )}
                      </div>
                    </div>

                    {!hasVideo &&
                      current.mediaType === "image" &&
                      current.mediaUrl && (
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

                    <div>
                      <p className="text-base font-semibold text-[#263B32]">
                        {current.clientName}
                      </p>
                      <p className="text-xs text-[#4A5750]">
                        {current.location} • {current.programTaken}
                      </p>
                    </div>
                  </div>

                  {/* Right Side (Mobile below text): 9:16 Vertical Video Thumbnail */}
                  {hasVideo && current.mediaUrl && (
                    <div className="mx-auto w-full max-w-[240px] shrink-0 md:mx-0">
                      <button
                        type="button"
                        onClick={(e) =>
                          openPopupFromThumb(current.mediaUrl!, e.currentTarget)
                        }
                        aria-label={`Play video testimonial from ${current.clientName}`}
                        className="group relative block aspect-[9/16] w-full overflow-hidden rounded-[1.5rem] border border-[#82927A]/25 bg-[#1B2B24] shadow-[0_18px_45px_-18px_rgba(38,59,50,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B69B65] md:h-[427px] md:w-[240px]"
                      >
                        {current.posterUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={current.posterUrl}
                            alt={`${current.clientName} testimonial video thumbnail`}
                            loading="lazy"
                            decoding="async"
                            className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        ) : (
                          <video
                            src={`${current.mediaUrl}#t=0.1`}
                            preload="metadata"
                            muted
                            playsInline
                            className="pointer-events-none block h-full w-full object-cover"
                          />
                        )}

                        <span
                          aria-hidden="true"
                          className="absolute inset-0 bg-black/15 transition-colors duration-300 group-hover:bg-black/25"
                        />

                        {/* Centered Round Play Button with Soft Hover Scale & Glow */}
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/75 bg-[#263B32]/85 text-[#F8F6F0] shadow-[0_0_24px_rgba(182,155,101,0.42)] backdrop-blur-sm transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-[#263B32] group-hover:shadow-[0_0_40px_rgba(182,155,101,0.75)]">
                            <Play className="ml-0.5 h-5 w-5 fill-current text-[#B69B65]" />
                          </span>
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Carousel Counter, Dots & Navigation Arrows */}
                {total > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#82927A]/18 pt-5">
                    <span className="text-xs font-medium tracking-widest text-[#4A5750]">
                      {String(safeIndex + 1).padStart(2, "0")} /{" "}
                      {String(total).padStart(2, "0")}
                    </span>

                    <div className="flex items-center gap-3">
                      <div
                        className="flex items-center gap-1.5"
                        role="tablist"
                        aria-label="Select testimonial slide"
                      >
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
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <InstagramStudentWords compact={isHomeSection} />
      </div>

      {/* Full-Screen Video-Only Pop-Up Portal */}
      {isClient &&
        createPortal(
          <AnimatePresence>
            {popupVideoUrl && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Client testimonial video"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                onClick={closePopup}
                className="fixed inset-0 z-[100] m-0 flex items-center justify-center bg-black/82 p-0 backdrop-blur-md"
              >
                <motion.div
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: popupOriginOffset.x * 0.45,
                          y: popupOriginOffset.y * 0.45,
                          scale: 0.72,
                        }
                  }
                  animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  exit={
                    prefersReduced
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: popupOriginOffset.x * 0.45,
                          y: popupOriginOffset.y * 0.45,
                          scale: 0.72,
                        }
                  }
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative m-0 overflow-hidden rounded-2xl bg-black p-0 shadow-2xl"
                >
                  <button
                    type="button"
                    onClick={closePopup}
                    aria-label="Close video"
                    className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/80"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <video
                    ref={popupVideoRef}
                    src={popupVideoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="m-0 block h-auto max-h-[94dvh] w-auto max-w-[94vw] object-contain p-0"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}


/**
 * Real student-testimonial Reels from @yogawithsuddha, hosted locally
 * like the other video testimonials. Audited 17 Dec 2026 across 247 posts,
 * then Jigisha Pujara and Anushika Bhatia added at Suddha's request.
 * Renuka Ben videos were removed 17 Dec 2026 at Suddha's request
 * (she identified them as AI-made; originals only on the site).
 * Homepage leads with the most-watched client story and
 * Anushika Bhatia, whose online + studio experience is the strongest
 * online-student proof available. Jigisha Pujara is testimonials-page
 * only: her Reel/caption uses "medicine-free life" wording, a
 * medical-claims risk for international visitors, so it is not featured
 * on the homepage. No quotes are invented here — students speak in
 * their own words. Homepage shows two; the page shows the full set.
 */
/**
 * Google Business Profile trust banner. Verified 17 Dec 2026: "Yoga with
 * Suddha" (ISCON Platinum, Bopal, Ahmedabad) rated 4.9 from 77 Google
 * reviews. Copy uses "75+" so it stays honest as reviews grow; no
 * individual review text is copied here — visitors read them on Google.
 */
function GoogleReviewsBanner() {
  return (
    <div className="mb-12 flex flex-col items-center gap-5 rounded-[1.75rem] border border-[#82927A]/25 bg-[#FFFEFA] px-6 py-7 text-center shadow-[0_20px_50px_-24px_rgba(38,59,50,0.22)] sm:flex-row sm:justify-between sm:px-9 sm:text-left">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
        <div
          className="flex items-center gap-1"
          role="img"
          aria-label={`Rated ${BRAND_CONTACT.googleRating} out of 5 on Google`}
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              aria-hidden="true"
              className="h-5 w-5 fill-[#B69B65] text-[#B69B65]"
            />
          ))}
        </div>
        <div>
          <p className="font-display text-xl font-semibold leading-tight text-[#1D2722] sm:text-2xl">
            {BRAND_CONTACT.googleRating} from{" "}
            {BRAND_CONTACT.googleReviewCountLabel} Google reviews
          </p>
          <p className="mt-1 text-sm text-[#4A5750]">
            Yoga with Suddha on Google — rated by students, as shown on our
            Google profile.
          </p>
        </div>
      </div>
      <a
        href={BRAND_CONTACT.googleReviewsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#263B32] px-6 py-3 text-sm font-semibold text-[#F8F6F0] shadow-sm transition-colors hover:bg-[#1B2B24]"
      >
        <span>Read reviews on Google</span>
        <ExternalLink className="h-4 w-4 text-[#B69B65]" aria-hidden="true" />
      </a>
    </div>
  );
}

function InstagramStudentWords({ compact = false }: { compact?: boolean }) {
  return (
    <div className="mx-auto mt-14 max-w-6xl">
      <GoogleReviewsBanner />
      <div className="text-center">
        <span className="inline-block rounded-full border border-[#82927A]/30 bg-[#F8F6F0] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
          Student Words
        </span>
        <h3 className="font-display mt-4 text-2xl font-semibold leading-tight text-[#1D2722] sm:text-3xl">
          Hear it from Suddha&apos;s students
        </h3>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5750] sm:text-base">
          Real testimonial Reels first shared on{" "}
          <a
            href={BRAND_CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#263B32] underline decoration-[#B69B65] decoration-2 underline-offset-4 hover:text-[#5B6D56]"
          >
            @yogawithsuddha
          </a>
          . Individual experiences vary and are not a promise of the same
          result for every client.
        </p>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <LocalReelVideo
          videoSrc="/videos/testimonial-real-stories.mp4"
          posterSrc="/images/testimonial-real-stories-poster.jpg"
          reelUrl="https://www.instagram.com/reel/Dbdcj1cIqLX/"
          title="A student's story, in her own words"
          caption="A student's own account of her journey with Suddha Agarwaal — our most-watched client story on Instagram."
        />
        <LocalReelVideo
          videoSrc="/videos/testimonial-anushika-bhatia.mp4"
          posterSrc="/images/testimonial-anushika-bhatia-poster.jpg"
          reelUrl="https://www.instagram.com/reel/DSVPTiJjZdZ/"
          title="Anushika Bhatia — Ahmedabad, online + studio student"
          caption="Anushika Bhatia, from Suddha's Ahmedabad society, practised online before joining in the studio, and shares how personal attention stayed the same in both."
        />
        <figure className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#82927A]/25 bg-[#FFFEFA] shadow-[0_20px_50px_-24px_rgba(38,59,50,0.22)]">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/images/testimonial-divya-bhojwani-poster.jpg"
              alt="Divya Bhojwani, online yoga student from Navi Mumbai"
              fill
              loading="lazy"
              sizes="(max-width: 640px) 100vw, 33vw"
              className="object-cover object-[center_22%]"
            />
          </div>
          <div className="flex flex-1 flex-col p-6">
            <Quote className="h-6 w-6 text-[#B69B65]" />
            <blockquote className="mt-3 flex-1 text-base leading-relaxed text-[#263B32]">
              &ldquo;Your classes have really helped me relax my mind, improve
              my flexibility, work on my weight loss, and feel more energetic.
              One thing I really love is that your classes are never boring
              — there&apos;s always something new to learn.&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-sm text-[#4A5750]">
              <span className="font-semibold text-[#1D2722]">
                Divya Bhojwani
              </span>{" "}
              — Navi Mumbai, online student since Feb 2025, in her own words
            </figcaption>
          </div>
        </figure>
        <figure className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#82927A]/25 bg-[#FFFEFA] shadow-[0_20px_50px_-24px_rgba(38,59,50,0.22)]">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/images/testimonial-bina-patel.jpg"
              alt="Bina Patel, online yoga student from South Africa"
              fill
              loading="lazy"
              sizes="(max-width: 640px) 100vw, 33vw"
              className="object-cover object-[center_22%]"
            />
          </div>
          <div className="flex flex-1 flex-col p-6">
            <Quote className="h-6 w-6 text-[#B69B65]" />
            <blockquote className="mt-3 flex-1 text-base leading-relaxed text-[#263B32]">
              &ldquo;I&apos;ve been practicing with Sudhaji for over 8
              months, and I&apos;m noticeably stronger. My core strength and
              stability have improved, and so has my leg strength. I&apos;ve
              also lost weight through consistent practice, and her classes
              have motivated me to make lifestyle changes beyond the mat.
              Highly recommend!&rdquo;
            </blockquote>
            <figcaption className="mt-4 text-sm text-[#4A5750]">
              <span className="font-semibold text-[#1D2722]">
                Bina Patel
              </span>{" "}
              — South Africa, online student for 8 months, in her own words
            </figcaption>
          </div>
        </figure>
        <LocalReelVideo
          videoSrc="/videos/testimonial-anita-bansal.mp4"
          posterSrc="/images/testimonial-anita-bansal-poster.jpg"
          reelUrl="https://www.instagram.com/reel/DhfaQO0suOb/"
          title="Anita Bansal — Sardarsahar, Rajasthan, online student, 11 months"
          caption="Anita Bansal, learning online for 11 months from Sardarsahar, Rajasthan, shares in her own words how her energy has increased and her days feel happier and more positive."
        />
        <LocalReelVideo
          videoSrc="/videos/testimonial-rashmi-soni.mp4"
          posterSrc="/images/testimonial-rashmi-soni-poster.jpg"
          reelUrl="https://www.instagram.com/reel/DhQST9ruFne/"
          title="Rashmi Soni — Ahmedabad, online student, 4 months"
          caption="Rashmi Soni, learning online for four months, shares in her own words how her leg, joint and back pain have eased, with diet guidance and fresher, less tired mornings."
        />
        <LocalReelVideo
          videoSrc="/videos/testimonial-zeel-shah.mp4"
          posterSrc="/images/testimonial-zeel-shah-poster.jpg"
          reelUrl="https://www.instagram.com/reel/DhQoqwDO1J8/"
          title="Zeel Shah — Ahmedabad, online student, 3 months"
          caption="Zeel Shah, learning online for three months, shares in her own words how yoga practice and food guidance with Suddha have supported her: &ldquo;She has a solution for every problem.&rdquo;"
        />
        <LocalReelVideo
          videoSrc="/videos/testimonial-dinesh-agarwal.mp4"
          posterSrc="/images/testimonial-dinesh-agarwal-poster.jpg"
          eyebrow="Family words"
          title="Dinesh Agarwal — Delhi"
          caption="Suddha&apos;s uncle-in-law Dinesh Agarwal shares in his own words: after 40 years of acidity, Suddha&apos;s lifestyle and yoga guidance brought him much relief."
        />
        {!compact && (
          <>
            <LocalReelVideo
              videoSrc="/videos/testimonial-member-voices.mp4"
              posterSrc="/images/testimonial-member-voices-poster.jpg"
              reelUrl="https://www.instagram.com/reel/DZuchW4o4M8/"
              title="Ahmedabad studio members, unscripted"
              caption="Members speaking spontaneously at the one-year wellness celebration — no rehearsals, no scripts."
            />
            <LocalReelVideo
              videoSrc="/videos/testimonial-sangeeta-kotecha.mp4"
              posterSrc="/images/testimonial-sangeeta-kotecha-poster.jpg"
              reelUrl="https://www.instagram.com/reel/Dba70F-oPpk/"
              title="Sangeeta Kotecha — student tribute"
              caption="Student Sangeeta Kotecha's heartfelt poem and blessings for her teacher."
            />
            <LocalReelVideo
              videoSrc="/videos/testimonial-jigisha-pujara.mp4"
              posterSrc="/images/testimonial-jigisha-pujara-poster.jpg"
              reelUrl="https://www.instagram.com/reel/DSmu3ZciIoS/"
              title="Jigisha Pujara shares her experience"
              caption="Jigisha Pujara from ISKCON Platinum, Ahmedabad, a student for 5–6 months, speaks about her progress in the postures and the personal attention she receives."
            />
            <figure className="flex h-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-[#82927A]/25 bg-[#263B32] p-6 text-[#F8F6F0] shadow-[0_20px_50px_-24px_rgba(38,59,50,0.35)] sm:p-7">
              <div>
                <Quote className="h-6 w-6 text-[#B69B65]" />
                <blockquote className="font-display mt-4 text-2xl font-normal leading-relaxed">
                  &ldquo;After every session, I feel calm, peaceful, and full
                  of positive energy.&rdquo;
                </blockquote>
                <figcaption className="mt-4 text-sm text-[#F8F6F0]/80">
                  Sumita, student — nine-month yoga journey with Yoga with Suddha
                </figcaption>
              </div>
              <a
                href="https://www.instagram.com/p/DT38vIUjcLC/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#B69B65] hover:text-[#F8F6F0]"
              >
                Originally on Instagram @yogawithsuddha
              </a>
            </figure>
          </>
        )}
      </div>
    </div>
  );
}
