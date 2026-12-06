import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="bg-[#FCF8F0] py-16 sm:py-24">
      <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-5 text-sm leading-relaxed text-[#4D594B]">
        <h1 className="font-display text-4xl font-semibold text-[#1F291E]">
          Terms &amp; Conditions
        </h1>
        <p>
          All coaching programmes, yoga classes, breathwork sessions and
          personal development workshops offered by Yoga with Suddha are
          educational and wellness-oriented services.
        </p>
        <p>
          Participants are responsible for ensuring they have medical clearance
          for physical movement where appropriate and for informing Sudha
          Agarwaal of any injuries, surgeries or mobility restrictions prior to
          practice.
        </p>
        <p>
          Workshop materials, recorded guidance and session resources are
          provided for personal use and may not be redistributed commercially
          without written consent.
        </p>
      </article>
    </div>
  );
}
