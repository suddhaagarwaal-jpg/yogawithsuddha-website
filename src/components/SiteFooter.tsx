import { Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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

export function SiteFooter() {
  return (
    <footer className="bg-[#1E3B1A] text-[#FCF8F0]/85 border-t border-[#547C50]/30">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-[#EAD9BA]/40 bg-[#FCF8F0]">
                <Image
                  src="/images/logo.jpg"
                  alt="Yoga with Suddha Logo"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="font-display block text-2xl font-semibold text-[#FCF8F0]">
                  Yoga with Suddha
                </span>
                <span className="text-[11px] text-[#EAD9BA]">
                  Founded by Sudha Agarwaal
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FCF8F0]/75">
              15 years of experience in yoga, holistic wellness, mindset
              development and professional training—supporting international and
              Indian clients with warmth, integrity and personal guidance.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
              Explore
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-[#FCF8F0]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FCF8F0]">
                  About Sudha
                </Link>
              </li>
              <li>
                <Link href="/approach" className="hover:text-[#FCF8F0]">
                  My Approach
                </Link>
              </li>
              <li>
                <Link href="/credentials" className="hover:text-[#FCF8F0]">
                  Credentials
                </Link>
              </li>
              <li>
                <Link href="/testimonials" className="hover:text-[#FCF8F0]">
                  Testimonials
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Divisions */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
              Services &amp; Divisions
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/wellness-coaching" className="hover:text-[#FCF8F0]">
                  Wellness Coaching
                </Link>
              </li>
              <li>
                <Link
                  href="/emotional-wellbeing"
                  className="hover:text-[#FCF8F0]"
                >
                  Emotional Wellbeing Support
                </Link>
              </li>
              <li>
                <Link href="/personal-growth" className="hover:text-[#FCF8F0]">
                  Personal Growth
                </Link>
              </li>
              <li>
                <Link
                  href="/training-workshops"
                  className="hover:text-[#FCF8F0]"
                >
                  Training &amp; Workshops
                </Link>
              </li>
              <li>
                <Link
                  href="/india-yoga-classes"
                  className="hover:text-[#FCF8F0]"
                >
                  India Yoga Classes
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Socials */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#EAD9BA]">
              Connect
            </p>
            <div className="mt-4 space-y-2.5 text-sm">
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="flex items-center gap-2 text-[#FCF8F0]/85 hover:text-[#FCF8F0]"
              >
                <Mail className="h-4 w-4 text-[#EAD9BA]" />
                <span>{BRAND_CONTACT.email}</span>
              </a>
              <a
                href={`mailto:${BRAND_CONTACT.secondaryEmail}`}
                className="flex items-center gap-2 text-xs text-[#FCF8F0]/75 hover:text-[#FCF8F0]"
              >
                <Mail className="h-3.5 w-3.5 text-[#EAD9BA]" />
                <span>{BRAND_CONTACT.secondaryEmail}</span>
              </a>
              <a
                href={BRAND_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs font-medium text-[#EAD9BA] hover:text-[#FCF8F0]"
              >
                WhatsApp: {BRAND_CONTACT.whatsappDisplay}
              </a>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={BRAND_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FCF8F0]/20 px-3.5 py-1.5 text-xs font-medium hover:border-[#EAD9BA]"
                >
                  <InstagramIcon className="h-3.5 w-3.5 text-[#EAD9BA]" />
                  <span>Instagram</span>
                </a>
                <a
                  href={BRAND_CONTACT.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#FCF8F0]/20 px-3.5 py-1.5 text-xs font-medium hover:border-[#EAD9BA]"
                >
                  <YoutubeIcon className="h-3.5 w-3.5 text-[#EAD9BA]" />
                  <span>YouTube</span>
                </a>
              </div>
              <div className="pt-2 flex flex-wrap gap-3 text-xs">
                <Link
                  href="/contact"
                  className="text-[#EAD9BA] underline underline-offset-4 hover:text-[#FCF8F0]"
                >
                  Contact &amp; Discovery Call
                </Link>
                <Link
                  href="/admin"
                  className="text-[#FCF8F0]/60 hover:text-[#FCF8F0]"
                >
                  Admin
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Disclaimer Row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#FCF8F0]/15 pt-6 text-xs text-[#FCF8F0]/65 md:flex-row">
          <p>&copy; 2026 Yoga with Suddha. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[#FCF8F0]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#FCF8F0]">
              Terms &amp; Conditions
            </Link>
            <Link href="/refund-policy" className="hover:text-[#FCF8F0]">
              Cancellation &amp; Refund Policy
            </Link>
            <Link href="/wellness-disclaimer" className="hover:text-[#FCF8F0]">
              Wellness &amp; Medical Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
