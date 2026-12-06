import type { Metadata } from "next";
import { Award, ShieldCheck } from "lucide-react";
import { CredentialsShowcase } from "@/components/credentials/CredentialsShowcase";
import { getCredentialsList } from "@/lib/platform-store";

export const metadata: Metadata = {
  title: "Credentials & Qualifications",
  description:
    "Verified certifications, yoga teacher training, JCI National Trainer qualification, mindset education and personal meditation practice of Sudha Agarwaal.",
};

export const dynamic = "force-dynamic";

export default async function CredentialsPage() {
  const credentials = await getCredentialsList(false);

  return (
    <div className="bg-[#FCF8F0] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#547C50]/25 bg-[#F6EFE2] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#547C50]">
            <Award className="h-3.5 w-3.5" />
            <span>Verified Credentials</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1F291E] sm:text-5xl">
            Professional Qualifications, Certifications &amp; Continuing
            Learning
          </h1>
          <p className="mt-4 text-base text-[#4D594B]">
            Each certificate below is presented individually with its verified
            issuing organisation, completion date and factual scope. Click any
            certificate image to enlarge and inspect it clearly.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] px-4 py-2.5 text-xs text-[#4D594B]">
            <ShieldCheck className="h-4 w-4 text-[#547C50]" />
            <span>
              Additional verified qualifications (including Kids Yoga and
              specialist trainings) can be added directly via the Admin
              Dashboard as certificates are supplied.
            </span>
          </div>
        </div>

        <CredentialsShowcase credentials={credentials} />
      </div>
    </div>
  );
}
