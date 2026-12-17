import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Yoga with Suddha collects, uses and protects your personal information." };

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F8F6F0] py-16 sm:py-24">
      <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-5 text-sm leading-relaxed text-[#4A5750]">
        <h1 className="font-display text-4xl font-semibold text-[#1D2722]">
          Privacy Policy
        </h1>
        <p>
          Yoga with Suddha collects only the personal information you
          voluntarily submit through discovery call forms, coaching enquiries,
          class registrations and booking checkouts (such as your name, email
          address, country, timezone, WhatsApp contact number and session goals).
        </p>
        <p>
          We use this information solely to schedule sessions, send booking
          confirmations, manage memberships and respond to your enquiries.
          Payment card or banking credentials are processed securely through
          Razorpay and are never stored on Yoga with Suddha servers.
        </p>
        <p>
          Optional analytics storage is enabled only with your consent via the
          site consent banner. To request access or deletion of your personal
          records, please contact the official email listed in our footer.
        </p>
      </article>
    </div>
  );
}
