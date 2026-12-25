import type { Metadata } from "next";
import { Award, CheckCircle2, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ABOUT_CONTENT, BRAND_CONTACT } from "@/data/site-content";

export const metadata: Metadata = {
  title: "About Suddha Agarwaal",
  description:
    "Meet Suddha Agarwaal—Yoga Trainer, Life Coach, Wellness & Personal Development Professional and JCI National Trainer of India with 15 years of coaching and training experience.",
};

export default function AboutPage() {
  return (
    <div className="bg-[#F8F6F0]">
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-md lg:max-w-none">
                <div className="relative aspect-square overflow-hidden rounded-full border border-[#82927A]/20 bg-[#FFFEFA] p-2.5 shadow-xl">
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <Image
                      src={ABOUT_CONTENT.portraitImage}
                      alt={ABOUT_CONTENT.portraitAlt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-[center_18%]"
                    />
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {ABOUT_CONTENT.practiceGallery.map((photo) => (
                    <div
                      key={photo.src}
                      className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#82927A]/15 bg-[#EDE8DD]"
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="180px"
                        className="object-cover object-[center_22%]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Founder • Yoga with Suddha</span>
              </span>
              <h1 className="font-display mt-4 text-4xl font-semibold text-[#1D2722] sm:text-5xl">
                {ABOUT_CONTENT.heading}
              </h1>
              <p className="mt-2 text-sm font-semibold text-[#5B6D56] sm:text-base">
                {BRAND_CONTACT.tagline}
              </p>

              <div className="mt-6 space-y-4 text-base leading-relaxed text-[#4A5750]">
                {ABOUT_CONTENT.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ABOUT_CONTENT.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-center gap-3 rounded-2xl border border-[#82927A]/15 bg-[#FFFEFA] px-4 py-3.5 text-sm font-semibold text-[#1D2722]"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#5B6D56]" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              {/* Short text qualifications summary (certificate images live exclusively on /credentials) */}
              <div className="mt-8 rounded-2xl border border-[#82927A]/18 bg-[#EDE8DD] p-5 text-sm text-[#4A5750]">
                <p className="font-semibold text-[#1D2722]">
                  Verified Background Summary
                </p>
                <p className="mt-1.5 leading-relaxed">
                  312-Hour Yoga Teacher&apos;s Training (Aadarsh Amdavad, 2022),
                  Holistic Thyroid Healing &amp; Hormone Balance Program (IIAS,
                  2025), Props Yoga Certification (Gyanish Yoga Studio, 2025),
                  National Trainer of JCI India (2015), Silva Mind Control Basic
                  Series 101–404 (2014), and residential Vipassana meditation
                  practice.
                </p>
                <Link
                  href="/credentials"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#263B32] underline underline-offset-4 hover:text-[#5B6D56]"
                >
                  <Award className="h-3.5 w-3.5" />
                  <span>Inspect All Individual Certificates &rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
