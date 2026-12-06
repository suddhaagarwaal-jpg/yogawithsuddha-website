"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CountrySelector } from "@/components/CountrySelector";
import type { MarketCountryCode } from "@/lib/pricing-config";

interface SiteHeaderProps {
  selectedMarket: MarketCountryCode;
  onMarketChange: (code: MarketCountryCode) => void;
  onOpenTrialBooking: () => void;
}

const MAIN_NAV = [
  { label: "Home", href: "/" },
  { label: "About Sudha", href: "/about" },
  { label: "My Approach", href: "/approach" },
  { label: "Wellness Coaching", href: "/wellness-coaching" },
  { label: "Personal Growth", href: "/personal-growth" },
  { label: "Training & Workshops", href: "/training-workshops" },
  { label: "India Yoga Classes", href: "/india-yoga-classes" },
  { label: "Credentials", href: "/credentials" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({
  selectedMarket,
  onMarketChange,
  onOpenTrialBooking,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#FCF8F0]/95 backdrop-blur-md shadow-[0_6px_28px_-12px_rgba(30,59,26,0.16)] border-b border-[#547C50]/12 py-2"
          : "bg-[#FCF8F0]/85 backdrop-blur-sm py-2.5"
      }`}
    >
      <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#547C50]"
        >
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#547C50]/25 bg-[#FCF8F0] shadow-sm">
            <Image
              src="/images/logo.jpg"
              alt="Yoga with Suddha Logo"
              fill
              sizes="40px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold tracking-wide text-[#2E5228] sm:text-xl">
              Yoga with Suddha
            </span>
          </div>
        </Link>

        {/* Exact 10-link main navigation on xl screens */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-3.5 xl:flex"
        >
          {MAIN_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-[#2E5228] underline decoration-[#547C50] decoration-2 underline-offset-8 font-semibold"
                    : "text-[#1F291E]/80 hover:text-[#547C50]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Country Selector + Book Trial Session */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:block">
            <CountrySelector
              compact
              value={selectedMarket}
              onChange={onMarketChange}
            />
          </div>
          <button
            type="button"
            onClick={onOpenTrialBooking}
            className="hidden sm:inline-flex rounded-full bg-[#547C50] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#FCF8F0] shadow-sm transition-colors hover:bg-[#2E5228]"
          >
            Book a Trial Session
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#547C50]/25 bg-[#FCF8F0] text-[#2E5228] xl:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="max-h-[82vh] overflow-y-auto border-t border-[#547C50]/15 bg-[#FCF8F0] xl:hidden"
          >
            <div className="px-4 pt-3 sm:hidden">
              <CountrySelector
                value={selectedMarket}
                onChange={onMarketChange}
              />
            </div>
            <nav
              aria-label="Mobile navigation"
              className="mx-auto grid max-w-5xl grid-cols-1 gap-1 px-4 py-4 sm:grid-cols-2"
            >
              {MAIN_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    pathname === item.href
                      ? "bg-[#F6EFE2] text-[#2E5228] font-semibold"
                      : "text-[#1F291E] hover:bg-[#F6EFE2]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="sm:col-span-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenTrialBooking();
                  }}
                  className="w-full rounded-full bg-[#547C50] px-5 py-3 text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                >
                  Book a Trial Session
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
