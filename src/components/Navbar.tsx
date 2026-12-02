"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

interface NavbarProps {
  onOpenBooking: (programSlug?: string) => void;
}

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Programs", href: "#programs" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar({ onOpenBooking }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#FCF8F0]/92 backdrop-blur-md shadow-[0_6px_28px_-12px_rgba(30,59,26,0.16)] border-b border-[#547C50]/12 py-2.5"
          : "bg-[#FCF8F0]/70 backdrop-blur-sm py-3.5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Uploaded Yoga with Suddha Logo */}
        <a
          href="#home"
          className="group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#547C50] rounded-xl"
          aria-label="Yoga with Suddha Home"
        >
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#547C50]/25 bg-[#FCF8F0] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/images/logo.jpg"
              alt="Yoga with Suddha Logo"
              fill
              sizes="48px"
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-wide text-[#2E5228] sm:text-2xl">
              Yoga with Suddha
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#547C50]">
              Wellness &amp; Life Coaching
            </span>
          </div>
        </a>

        {/* Right: Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#1F291E]/85 transition-colors hover:text-[#547C50] focus:outline-none focus-visible:text-[#2E5228]"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => onOpenBooking()}
            className="text-sm font-medium text-[#2E5228] underline decoration-[#547C50]/40 underline-offset-4 transition-colors hover:text-[#547C50]"
          >
            Book a Session
          </button>
          <button
            type="button"
            onClick={() => onOpenBooking()}
            className="rounded-full bg-[#547C50] px-5 py-2.5 text-sm font-semibold text-[#FCF8F0] shadow-[0_8px_20px_-6px_rgba(84,124,80,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#2E5228] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E5228] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF8F0]"
          >
            Start Your Yoga Journey
          </button>
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#547C50]/25 bg-[#FCF8F0] text-[#2E5228] transition-colors hover:bg-[#F6EFE2] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-[#547C50]/15 bg-[#FCF8F0] lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={handleNavClick}
                  className="rounded-xl px-3 py-2.5 text-base font-medium text-[#1F291E] transition-colors hover:bg-[#F6EFE2] hover:text-[#2E5228]"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking();
                }}
                className="rounded-xl px-3 py-2.5 text-left text-base font-medium text-[#2E5228] transition-colors hover:bg-[#F6EFE2]"
              >
                Book a Session
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking();
                }}
                className="mt-2 w-full rounded-full bg-[#547C50] px-5 py-3 text-center text-sm font-semibold text-[#FCF8F0] shadow-md transition-colors hover:bg-[#2E5228]"
              >
                Start Your Yoga Journey
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
