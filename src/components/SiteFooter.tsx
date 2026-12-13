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
    <footer className="bg-[#263B32] text-[#F8F6F0]/88 border-t border-[#82927A]/25">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand */}
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-11 w-11 overflow-hidden rounded-full border border-[#B69B65]/55 bg-[#F8F6F0]">
                <Image
                  src="/images/logo.jpg"
                  alt="Yoga with Suddha Logo"
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="font-display block text-2xl font-semibold text-[#F8F6F0]">
                  Yoga with Suddha
                </span>
                <span className="text-[11px] text-[#E2D4B7]">
                  Founded by Sudha Agarwaal
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F8F6F0]/78">
              15 years of experience in yoga, holistic wellness, mindset
              development and professional training—supporting international and
              Indian clients with warmth, integrity and personal guidance.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69B65]">
              Explore
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-[#E2D4B7] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#E2D4B7] transition-colors">
                  About Sudha
                </Link>
              </li>
              <li>
                <Link href="/approach" className="hover:text-[#E2D4B7] transition-colors">
                  My Approach
                </Link>
              </li>
              <li>
                <Link href="/credentials" className="hover:text-[#E2D4B7] transition-colors">
                  Credentials
                </Link>
              </li>
              <li>
                <Link href="/testimonials" className="hover:text-[#E2D4B7] transition-colors">
                  Testimonials
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Divisions */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69B65]">
              Services &amp; Divisions
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/wellness-coaching" className="hover:text-[#E2D4B7] transition-colors">
                  Wellness Coaching
                </Link>
              </li>
              <li>
                <Link
                  href="/emotional-wellbeing"
                  className="hover:text-[#E2D4B7] transition-colors"
                >
                  Emotional Wellbeing Support
                </Link>
              </li>
              <li>
                <Link href="/personal-growth" className="hover:text-[#E2D4B7] transition-colors">
                  Personal Growth
                </Link>
              </li>
              <li>
                <Link
                  href="/training-workshops"
                  className="hover:text-[#E2D4B7] transition-colors"
                >
                  Training &amp; Workshops
                </Link>
              </li>
              <li>
                <Link
                  href="/#programs"
                  className="hover:text-[#E2D4B7] transition-colors"
                >
                  Online Programs
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Socials */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69B65]">
              Connect
            </p>
            <div className="mt-4 space-y-2.5 text-sm">
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="flex items-center gap-2 text-[#F8F6F0]/88 hover:text-[#E2D4B7]"
              >
                <Mail className="h-4 w-4 text-[#B69B65]" />
                <span>{BRAND_CONTACT.email}</span>
              </a>
              <a
                href={`mailto:${BRAND_CONTACT.secondaryEmail}`}
                className="flex items-center gap-2 text-xs text-[#F8F6F0]/78 hover:text-[#E2D4B7]"
              >
                <Mail className="h-3.5 w-3.5 text-[#B69B65]" />
                <span>{BRAND_CONTACT.secondaryEmail}</span>
              </a>
              <a
                href={BRAND_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs font-medium text-[#E2D4B7] hover:text-[#F8F6F0]"
              >
                WhatsApp: {BRAND_CONTACT.whatsappDisplay}
              </a>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={BRAND_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F6F0]/20 px-3.5 py-1.5 text-xs font-medium hover:border-[#B69B65]"
                >
                  <InstagramIcon className="h-3.5 w-3.5 text-[#B69B65]" />
                  <span>Instagram</span>
                </a>
                <a
                  href={BRAND_CONTACT.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F8F6F0]/20 px-3.5 py-1.5 text-xs font-medium hover:border-[#B69B65]"
                >
                  <YoutubeIcon className="h-3.5 w-3.5 text-[#B69B65]" />
                  <span>YouTube</span>
                </a>
              </div>
              <div className="pt-2 flex flex-wrap gap-3 text-xs">
                <Link
                  href="/contact"
                  className="text-[#E2D4B7] underline underline-offset-4 hover:text-[#F8F6F0]"
                >
                  Contact &amp; Discovery Call
                </Link>
                <Link
                  href="/india-yoga-classes"
                  className="text-[#F8F6F0]/70 underline underline-offset-4 hover:text-[#E2D4B7]"
                >
                  India Yoga Classes
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Disclaimer Row */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#F8F6F0]/15 pt-6 text-xs text-[#F8F6F0]/68 md:flex-row">
          <p>&copy; 2026 Yoga with Suddha. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy-policy" className="hover:text-[#F8F6F0]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#F8F6F0]">
              Terms &amp; Conditions
            </Link>
            <Link href="/refund-policy" className="hover:text-[#F8F6F0]">
              Cancellation &amp; Refund Policy
            </Link>
            <Link href="/wellness-disclaimer" className="hover:text-[#F8F6F0]">
              Wellness &amp; Medical Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
