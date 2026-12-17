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

const CENTER_NAV = [
  { label: "Home", href: "/" },
  { label: "About Suddha", href: "/about" },
  { label: "My Approach", href: "/approach" },
  { label: "Wellness Coaching", href: "/wellness-coaching" },
  { label: "Online Programs", href: "/#programs" },
  { label: "India Classes", href: "/india-yoga-classes" },
  { label: "Credentials", href: "/credentials" },
];

const DRAWER_NAV = [
  ...CENTER_NAV,
  { label: "Testimonials", href: "/testimonials" },
  { label: "Training & Workshops", href: "/training-workshops" },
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
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#F8F6F0]/95 backdrop-blur-md shadow-[0_6px_28px_-12px_rgba(38,59,50,0.16)] border-b border-[#82927A]/18 py-2"
          : "bg-[#F8F6F0]/90 backdrop-blur-sm py-2.5"
      }`}
    >
      <div className="mx-auto flex w-full max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 xl:grid xl:grid-cols-[auto_minmax(0,1fr)_auto] xl:gap-4 xl:px-5 min-[1400px]:gap-6 min-[1400px]:px-8">
        {/* LEFT SECTION: Compact Logo & Brand Name */}
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#82927A]"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#82927A]/30 bg-[#F8F6F0] p-0.5 shadow-sm transition-transform duration-300 group-hover:scale-105 2xl:h-12 2xl:w-12">
            <Image
              src="/images/logo.jpg"
              alt="Yoga with Suddha Logo"
              fill
              sizes="48px"
              className="object-contain"
              priority
            />
          </div>
          <span className="font-display text-lg font-semibold tracking-wide whitespace-nowrap text-[#263B32] min-[1400px]:text-xl">
            Yoga with Suddha
          </span>
        </Link>

        {/* CENTER SECTION: 7 Desktop Links (shown only at >= 1280px where width fits cleanly) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center justify-center gap-3 xl:flex min-[1400px]:gap-4 2xl:gap-6"
        >
          {CENTER_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] font-medium whitespace-nowrap transition-colors 2xl:text-sm ${
                  active
                    ? "font-semibold text-[#263B32] underline decoration-[#B69B65] decoration-2 underline-offset-8"
                    : "text-[#1D2722]/80 hover:text-[#263B32]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* RIGHT SECTION: Country/Currency Selector + Book Now + Mobile/Tablet Toggle */}
        <div className="flex shrink-0 items-center gap-2.5">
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
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#263B32] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#F8F6F0] shadow-sm transition-colors hover:bg-[#1B2B24] sm:px-5 sm:py-2.5"
          >
            Book Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#82927A]/30 bg-[#F8F6F0] text-[#263B32] xl:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Navigation Drawer (< 1280px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="max-h-[82vh] overflow-y-auto border-t border-[#82927A]/18 bg-[#F8F6F0] xl:hidden"
          >
            <div className="px-4 pt-3.5 sm:hidden">
              <CountrySelector
                value={selectedMarket}
                onChange={onMarketChange}
              />
            </div>
            <nav
              aria-label="Mobile and tablet navigation"
              className="mx-auto grid max-w-5xl grid-cols-1 gap-1 px-4 py-4 sm:grid-cols-2"
            >
              {DRAWER_NAV.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#EDE8DD] font-semibold text-[#263B32]"
                        : "text-[#1D2722] hover:bg-[#EDE8DD]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
