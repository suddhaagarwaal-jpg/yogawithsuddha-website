import type { Metadata } from "next";
import { ArrowRight, Brain, CheckCircle2, Compass, Sparkles } from "lucide-react";
import Link from "next/link";
import { TRAINING_CATEGORIES } from "@/data/site-content";

export const metadata: Metadata = {
  title: "Personal Growth & Mindset Coaching",
  description:
    "Mindset development, confidence, communication and personal effectiveness coaching led by Sudha Agarwaal, JCI National Trainer of India.",
};

export default function PersonalGrowthPage() {
  const personalCategories = TRAINING_CATEGORIES.filter((c) =>
    [
      "personal-development",
      "communication-skills",
      "emotional-intelligence",
      "leadership-development",
    ].includes(c.id)
  );

  return (
    <div className="bg-[#F8F6F0] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
            <Brain className="h-3.5 w-3.5" />
            <span>Mindset &amp; Life Coaching</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1D2722] sm:text-5xl">
            Personal Growth, Clarity &amp; Everyday Confidence
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4A5750] sm:text-lg">
            With 15 years across personal development, JCI national trainer
            education, Silva Mind Control training and holistic coaching, Sudha
            works with individuals seeking sharper focus, stronger self-belief,
            effective communication and calmer decision-making.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {personalCategories.map((cat) => (
            <div
              key={cat.id}
              className="rounded-3xl border border-[#82927A]/18 bg-[#FFFEFA] p-7 shadow-sm"
            >
              <h2 className="font-display text-2xl font-semibold text-[#263B32]">
                {cat.title}
              </h2>
              <p className="mt-1.5 text-sm text-[#4A5750]">{cat.subtitle}</p>
              <ul className="mt-4 space-y-2">
                {cat.modules.map((mod) => (
                  <li
                    key={mod}
                    className="flex items-center gap-2.5 text-sm text-[#1D2722]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5B6D56]" />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-[#82927A]/20 bg-[#EDE8DD] p-8 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5B6D56]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Individual or Organisational Programmes</span>
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-[#1D2722]">
              Explore Full Training Catalogue or Request a Workshop
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#4A5750]">
              View all 7 proposed training categories—including Student
              Development and Corporate Wellness—or book a personal Discovery
              Call to discuss individual coaching.
            </p>
          </div>
          <div className="mt-5 flex shrink-0 flex-wrap gap-3 sm:mt-0">
            <Link
              href="/training-workshops"
              className="inline-flex items-center gap-2 rounded-full bg-[#263B32] px-6 py-3 text-sm font-semibold text-[#F8F6F0] hover:bg-[#263B32]"
            >
              <Compass className="h-4 w-4" />
              <span>Training &amp; Workshops</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
