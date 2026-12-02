"use client";

import { Mail, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { BRAND_CONTACT } from "@/data/site-content";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3v6Z" />
    </svg>
  );
}

type LegalModalType = "privacy" | "terms" | "refund" | null;

const LEGAL_COPY: Record<
  Exclude<LegalModalType, null>,
  { title: string; body: string[] }
> = {
  privacy: {
    title: "Privacy Policy",
    body: [
      "Yoga with Suddha respects your privacy and handles personal information—such as your name, email address, country, timezone, and WhatsApp number—solely to coordinate your coaching sessions and booking confirmations.",
      "Payment card or banking credentials are processed directly by Razorpay and are never stored on Yoga with Suddha servers.",
      "Editable placeholder notice: Review and customise this policy with your business entity details before publishing live.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    body: [
      "Online yoga, breathing, meditation, and lifestyle coaching sessions offered by Yoga with Suddha are designed for general wellness and personal development.",
      "Coaching sessions do not constitute medical diagnosis, treatment, or a substitute for advice from your licensed physician. Participants are encouraged to inform Suddha of any physical or mobility limitations prior to practice.",
      "Editable placeholder notice: Update scheduling, session etiquette, and governing law details before launching.",
    ],
  },
  refund: {
    title: "Refund & Rescheduling Policy",
    body: [
      "Because coaching time and personalised guidance slots are reserved specifically for you across international timezones, please update this section with your official notice window for rescheduling and cancellations.",
      "If a technical payment failure occurs where an amount is debited without confirmation, verified duplicate or uncaptured payments are reconciled through Razorpay's standard settlement timeline.",
      "Editable placeholder notice: Specify your exact refund eligibility window prior to accepting live payments.",
    ],
  },
};

export function Footer() {
  const [legalModal, setLegalModal] = useState<LegalModalType>(null);

  return (
    <footer className="bg-[#1E3B1A] text-[#FCF8F0]/85 border-t border-[#547C50]/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#home" className="inline-flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-[#EAD9BA]/40 bg-[#FCF8F0]">
                <Image
                  src="/images/logo.jpg"
                  alt="Yoga with Suddha Logo"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <span className="font-display text-2xl font-semibold text-[#FCF8F0]">
                Yoga with Suddha
              </span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FCF8F0]/75">
              Personalised online yoga, breathwork, meditation and holistic
              wellness coaching with Suddha Agarwaal—supporting healthier, more
              balanced living worldwide.
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#home" className="hover:text-[#FCF8F0] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#FCF8F0] transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#programs" className="hover:text-[#FCF8F0] transition-colors">
                  Programs
                </a>
              </li>
              <li>
                <a
                  href="#testimonials"
                  className="hover:text-[#FCF8F0] transition-colors"
                >
                  Testimonials
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#FCF8F0] transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Socials Column */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
              Connect
            </p>
            <div className="mt-4 space-y-3 text-sm">
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="flex items-center gap-2.5 text-[#FCF8F0]/85 hover:text-[#FCF8F0]"
              >
                <Mail className="h-4 w-4 text-[#EAD9BA]" />
                <span>{BRAND_CONTACT.email}</span>
                {BRAND_CONTACT.emailIsPlaceholder && (
                  <span className="rounded bg-[#FCF8F0]/10 px-1.5 py-0.5 text-[10px] text-[#EAD9BA]">
                    Placeholder
                  </span>
                )}
              </a>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={BRAND_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FCF8F0]/20 px-3.5 py-1.5 text-xs font-medium hover:border-[#EAD9BA] hover:text-[#FCF8F0]"
                >
                  <InstagramIcon className="h-3.5 w-3.5 text-[#EAD9BA]" />
                  <span>Instagram</span>
                </a>
                <a
                  href={BRAND_CONTACT.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FCF8F0]/20 px-3.5 py-1.5 text-xs font-medium hover:border-[#EAD9BA] hover:text-[#FCF8F0]"
                >
                  <YoutubeIcon className="h-3.5 w-3.5 text-[#EAD9BA]" />
                  <span>YouTube</span>
                </a>
              </div>
              {BRAND_CONTACT.socialsArePlaceholder && (
                <p className="text-[11px] text-[#FCF8F0]/55">
                  Editable placeholder contact &amp; social links in{" "}
                  <code>src/data/site-content.ts</code>.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#FCF8F0]/15 pt-6 text-xs text-[#FCF8F0]/65 sm:flex-row">
          <p>&copy; 2026 Yoga with Suddha. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal("privacy")}
              className="hover:text-[#FCF8F0] transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="hover:text-[#FCF8F0] transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("refund")}
              className="hover:text-[#FCF8F0] transition-colors"
            >
              Refund Policy
            </button>
          </div>
        </div>
      </div>

      {/* Legal Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={LEGAL_COPY[legalModal].title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-[#547C50]/25 bg-[#FCF8F0] p-6 text-[#1F291E] shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#547C50]/15 pb-4">
              <h3 className="font-display text-2xl font-semibold text-[#2E5228]">
                {LEGAL_COPY[legalModal].title}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-[#4D594B] hover:bg-[#F6EFE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4D594B]">
              {LEGAL_COPY[legalModal].body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setLegalModal(null)}
              className="mt-6 w-full rounded-full bg-[#547C50] py-2.5 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </footer>
  );
}
