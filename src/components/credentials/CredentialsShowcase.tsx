"use client";

import { Award, Calendar, Camera, Expand, ShieldCheck, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  CREDENTIAL_CATEGORIES,
  type CredentialCategoryKey,
  type CredentialItem,
} from "@/data/site-content";

interface CredentialsShowcaseProps {
  credentials: CredentialItem[];
  compactPreview?: boolean;
}

const CATEGORY_ORDER: CredentialCategoryKey[] = [
  "YOGA_WELLNESS",
  "LEADERSHIP_TRAINING",
  "COACHING_MINDSET",
  "MEDITATION_PRACTICE",
];

export function CredentialsShowcase({
  credentials,
  compactPreview = false,
}: CredentialsShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<
    CredentialCategoryKey | "ALL"
  >("ALL");
  const [enlarged, setEnlarged] = useState<CredentialItem | null>(null);

  const displayList = compactPreview
    ? credentials.filter((c) => !c.isEventPhoto).slice(0, 6)
    : activeCategory === "ALL"
      ? credentials
      : credentials.filter((c) => c.category === activeCategory);

  const groupedCategories = compactPreview
    ? null
    : CATEGORY_ORDER.filter(
        (cat) => activeCategory === "ALL" || activeCategory === cat
      );

  const renderCard = (item: CredentialItem) => (
    <article
      key={item.id}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#547C50]/18 bg-[#FFFDF8] shadow-[0_12px_30px_-20px_rgba(46,82,40,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-[#547C50]/40"
    >
      {item.imageUrl ? (
        <button
          type="button"
          onClick={() => setEnlarged(item)}
          className="relative aspect-[4/3] w-full overflow-hidden bg-[#F6EFE2] text-left focus:outline-none"
          aria-label={`Enlarge ${item.title}`}
        >
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-contain p-2 transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-[#1E3B1A]/85 px-3 py-1 text-[11px] font-semibold text-[#FCF8F0] shadow">
            <Expand className="h-3 w-3" />
            <span>Enlarge</span>
          </span>
          {item.isEventPhoto && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FCF8F0]/95 px-2.5 py-1 text-[11px] font-semibold text-[#2E5228] border border-[#547C50]/20">
              <Camera className="h-3 w-3 text-[#547C50]" />
              <span>Journey Photo</span>
            </span>
          )}
        </button>
      ) : (
        <div className="flex aspect-[4/2.2] items-center justify-center bg-gradient-to-br from-[#F6EFE2] to-[#EFE4D1] p-6">
          <div className="flex flex-col items-center text-center gap-2">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#547C50]/15 text-[#2E5228]">
              <Award className="h-6 w-6" />
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#547C50]">
              Personal Practice &amp; Spiritual Learning
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#547C50]">
          <span>{CREDENTIAL_CATEGORIES[item.category].title}</span>
        </div>
        <h3 className="font-display mt-2 text-2xl font-semibold leading-snug text-[#1F291E]">
          {item.title}
        </h3>
        <p className="mt-1.5 text-xs font-semibold text-[#2E5228]">
          {item.issuer}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4D594B]">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-[#547C50]" />
            {item.dateLabel}
          </span>
          {item.certificateNo && (
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#547C50]" />
              {item.certificateNo}
            </span>
          )}
        </div>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4D594B]">
          {item.description}
        </p>

        {item.imageUrl && (
          <button
            type="button"
            onClick={() => setEnlarged(item)}
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2E5228] hover:text-[#547C50]"
          >
            <Expand className="h-3.5 w-3.5" />
            <span>View Full Certificate Image</span>
          </button>
        )}
      </div>
    </article>
  );

  return (
    <div>
      {!compactPreview && (
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("ALL")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              activeCategory === "ALL"
                ? "bg-[#547C50] text-[#FCF8F0]"
                : "border border-[#547C50]/25 bg-[#FFFDF8] text-[#2E5228] hover:bg-[#F6EFE2]"
            }`}
          >
            All Categories ({credentials.length})
          </button>
          {CATEGORY_ORDER.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                activeCategory === cat
                  ? "bg-[#547C50] text-[#FCF8F0]"
                  : "border border-[#547C50]/25 bg-[#FFFDF8] text-[#2E5228] hover:bg-[#F6EFE2]"
              }`}
            >
              {CREDENTIAL_CATEGORIES[cat].title}
            </button>
          ))}
        </div>
      )}

      {compactPreview ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayList.map(renderCard)}
        </div>
      ) : (
        <div className="space-y-16">
          {groupedCategories?.map((cat) => {
            const catMeta = CREDENTIAL_CATEGORIES[cat];
            const items = displayList.filter((i) => i.category === cat);
            if (items.length === 0) return null;

            return (
              <section key={cat} aria-labelledby={`heading-${cat}`}>
                <div className="mb-6 border-b border-[#547C50]/18 pb-4">
                  <h2
                    id={`heading-${cat}`}
                    className="font-display text-3xl font-semibold text-[#1F291E]"
                  >
                    {catMeta.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#4D594B]">
                    {catMeta.subtitle}
                  </p>
                  {catMeta.note && (
                    <p className="mt-2 inline-block rounded-xl border border-[#C8A870]/50 bg-[#FFFDF8] px-3.5 py-2 text-xs font-medium text-[#7A5E2A]">
                      {catMeta.note}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {items.map(renderCard)}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Certificate Lightbox Modal */}
      {enlarged && enlarged.imageUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={enlarged.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setEnlarged(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#547C50]/30 bg-[#FCF8F0] p-4 shadow-2xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1F291E]">
                  {enlarged.title}
                </h3>
                <p className="text-xs text-[#4D594B]">
                  {enlarged.issuer} • {enlarged.dateLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEnlarged(null)}
                aria-label="Close certificate preview"
                className="rounded-full p-2 text-[#4D594B] hover:bg-[#F6EFE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative h-[68vh] w-full overflow-hidden rounded-2xl bg-white border border-[#547C50]/15">
              <Image
                src={enlarged.imageUrl}
                alt={enlarged.title}
                fill
                sizes="90vw"
                className="object-contain p-2"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
