"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface SiteHeaderProps {
  onOpenDiscoveryCall: (defaultInterest?: string) => void;
}

const PRIMARY_NAV = [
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

export function SiteHeader({ onOpenDiscoveryCall }: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const topDirectLinks = [
    { label: "Home", href: "/" },
    { label: "About Sudha", href: "/about" },
    { label: "My Approach", href: "/approach" },
    { label: "Wellness Coaching", href: "/wellness-coaching" },
    { label: "Credentials", href: "/credentials" },
    { label: "Contact", href: "/contact" },
  ];

  const programmeMenuLinks = [
    { label: "Personal Growth", href: "/personal-growth" },
    { label: "Training & Workshops", href: "/training-workshops" },
    { label: "Emotional Wellbeing", href: "/emotional-wellbeing" },
    { label: "India Yoga Classes", href: "/india-yoga-classes" },
    { label: "Testimonials", href: "/testimonials" },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#FCF8F0]/95 backdrop-blur-md shadow-[0_6px_28px_-12px_rgba(30,59,26,0.16)] border-b border-[#547C50]/12 py-2.5"
          : "bg-[#FCF8F0]/80 backdrop-blur-sm py-3"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#547C50]"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#547C50]/25 bg-[#FCF8F0] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/images/logo.jpg"
              alt="Yoga with Suddha Logo"
              fill
              sizes="44px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-wide text-[#2E5228] sm:text-2xl">
              Yoga with Suddha
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#547C50]">
              Wellness • Coaching • Training
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 xl:flex"
        >
          {topDirectLinks.slice(0, 4).map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-[#2E5228] underline decoration-[#547C50] decoration-2 underline-offset-8"
                    : "text-[#1F291E]/80 hover:text-[#547C50]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {/* Programmes & Divisions Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setMoreOpen(true)}
            onMouseLeave={() => setMoreOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap text-[#1F291E]/80 hover:text-[#547C50]"
            >
              <span>Training &amp; Classes</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full mt-2 w-60 rounded-2xl border border-[#547C50]/20 bg-[#FFFDF8] p-2 shadow-xl"
                >
                  {programmeMenuLinks.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      onClick={() => setMoreOpen(false)}
                      className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        pathname === sub.href
                          ? "bg-[#F6EFE2] text-[#2E5228]"
                          : "text-[#1F291E]/85 hover:bg-[#F6EFE2] hover:text-[#2E5228]"
                      }`}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {topDirectLinks.slice(4).map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "text-[#2E5228] underline decoration-[#547C50] decoration-2 underline-offset-8"
                    : "text-[#1F291E]/80 hover:text-[#547C50]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => onOpenDiscoveryCall()}
            className="rounded-full bg-[#547C50] px-5 py-2.5 text-xs font-semibold whitespace-nowrap text-[#FCF8F0] shadow-[0_8px_20px_-6px_rgba(84,124,80,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2E5228]"
          >
            Book a Discovery Call
          </button>
        </nav>

        {/* Mobile / Tablet Right Controls */}
        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={() => onOpenDiscoveryCall()}
            className="hidden sm:inline-flex rounded-full bg-[#547C50] px-4 py-2 text-xs font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
          >
            Book a Discovery Call
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#547C50]/25 bg-[#FCF8F0] text-[#2E5228]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer containing all 10+ navigation pages */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="max-h-[82vh] overflow-y-auto border-t border-[#547C50]/15 bg-[#FCF8F0] xl:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto grid max-w-7xl grid-cols-1 gap-1 px-4 py-4 sm:grid-cols-2 sm:px-6"
            >
              {PRIMARY_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    pathname === item.href
                      ? "bg-[#F6EFE2] text-[#2E5228] font-semibold"
                      : "text-[#1F291E] hover:bg-[#F6EFE2]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/emotional-wellbeing"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1F291E] hover:bg-[#F6EFE2]"
              >
                Emotional Wellbeing Support
              </Link>
              <div className="sm:col-span-2 pt-2 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDiscoveryCall();
                  }}
                  className="flex-1 rounded-full bg-[#547C50] px-5 py-3 text-center text-sm font-semibold text-[#FCF8F0] hover:bg-[#2E5228]"
                >
                  Book a Discovery Call
                </button>
                <Link
                  href="/training-workshops"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-[#547C50] px-5 py-3 text-center text-sm font-semibold text-[#2E5228] hover:bg-[#F6EFE2]"
                >
                  Enquire About Training
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
