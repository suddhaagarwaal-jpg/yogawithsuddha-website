"use client";

import { ExternalLink, Play } from "lucide-react";

interface LocalReelVideoProps {
  /** Locally hosted MP4 under /public, e.g. /videos/testimonial.mp4 */
  videoSrc: string;
  /** Poster image under /public, e.g. /images/testimonial-poster.jpg */
  posterSrc: string;
  /** Original Instagram Reel URL, kept for attribution. */
  reelUrl?: string;
  title: string;
  caption: string;
  eyebrow?: string;
}

/**
 * Premium card playing a locally hosted copy of Suddha's own Instagram
 * Reel in a native video player, with a small attribution link back to
 * the original post on @yogawithsuddha.
 */
export function LocalReelVideo({
  videoSrc,
  posterSrc,
  reelUrl,
  title,
  caption,
  eyebrow = "Student words",
}: LocalReelVideoProps) {
  return (
    <figure className="flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-[#82927A]/25 bg-[#FFFEFA] shadow-[0_20px_50px_-24px_rgba(38,59,50,0.22)]">
      <div className="relative aspect-[9/13] w-full overflow-hidden bg-[#1B2B24] sm:aspect-[9/12]">
        <video
          src={videoSrc}
          poster={posterSrc}
          controls
          playsInline
          preload="none"
          aria-label={title}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <figcaption className="flex flex-1 flex-col gap-1.5 p-5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B6D56]">
          <Play className="h-3 w-3 fill-current text-[#B69B65]" />
          {eyebrow}
        </span>
        <span className="font-display text-lg font-semibold leading-snug text-[#1D2722]">
          {title}
        </span>
        <span className="flex-1 text-sm leading-relaxed text-[#4A5750]">
          {caption}
        </span>
        {reelUrl && (
        <a
          href={reelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#263B32] underline decoration-[#B69B65] decoration-2 underline-offset-4 hover:text-[#5B6D56]"
        >
          Originally on Instagram @yogawithsuddha
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        )}
      </figcaption>
    </figure>
  );
}
