import type { Metadata } from "next";

export const metadata: Metadata = { title: "Wellness & Medical Disclaimer", description: "Wellness scope and medical disclaimer for Yoga with Suddha programmes." };

export default function WellnessDisclaimerPage() {
  return (
    <div className="bg-[#F8F6F0] py-16 sm:py-24">
      <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-5 text-sm leading-relaxed text-[#4A5750]">
        <h1 className="font-display text-4xl font-semibold text-[#1D2722]">
          Wellness &amp; Medical Disclaimer
        </h1>
        <p>
          Services offered by Yoga with Suddha—including Holistic Wellness
          Coaching, Emotional Wellbeing &amp; Mind-Body Support, Yoga Classes
          and Personal Development Workshops—are non-clinical wellness and
          educational practices.
        </p>
        <p>
          Suddha Agarwaal is a Yoga Trainer, Life Coach, Wellness &amp; Personal
          Development Professional and JCI National Trainer of India. She is not
          a licensed physician, psychologist, psychiatrist or clinical mental
          health therapist.
        </p>
        <p>
          No programme or session claims to diagnose, cure, treat or prevent
          medical or psychiatric conditions, including clinical depression or
          endocrine disorders. Always consult your qualified medical doctor or
          licensed mental-health professional regarding any health condition or
          before changing prescribed treatment.
        </p>
      </article>
    </div>
  );
}
