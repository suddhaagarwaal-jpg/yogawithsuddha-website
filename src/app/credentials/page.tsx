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
    <div className="bg-[#F8F6F0] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#82927A]/25 bg-[#EDE8DD] px-4 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#5B6D56]">
            <Award className="h-3.5 w-3.5" />
            <span>Verified Credentials</span>
          </span>
          <h1 className="font-display mt-4 text-4xl font-semibold text-[#1D2722] sm:text-5xl">
            Professional Qualifications, Certifications &amp; Continuing
            Learning
          </h1>
          <p className="mt-4 text-base text-[#4A5750]">
            Each certificate below is presented individually with its verified
            issuing organisation, completion date and factual scope. Click any
            certificate image to enlarge and inspect it clearly.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-[#82927A]/20 bg-[#FFFEFA] px-4 py-2.5 text-xs text-[#4A5750]">
            <ShieldCheck className="h-4 w-4 text-[#5B6D56]" />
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
