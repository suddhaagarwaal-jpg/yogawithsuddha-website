"use client";

import { useState } from "react";
import { BookingModal } from "@/components/booking/BookingModal";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { AboutSection } from "@/components/sections/AboutSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProgramsSection } from "@/components/sections/ProgramsSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { WhySection } from "@/components/sections/WhySection";
import type { FaqItem, ProgramItem, TestimonialItem } from "@/data/site-content";
import type { SupportedCurrency } from "@/lib/currencies";

interface HomeClientProps {
  programs: ProgramItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
}

export function HomeClient({ programs, testimonials, faqs }: HomeClientProps) {
  const [selectedCurrency, setSelectedCurrency] =
    useState<SupportedCurrency>("USD");
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingProgramSlug, setBookingProgramSlug] = useState<
    string | undefined
  >(programs[0]?.slug);

  const handleOpenBooking = (programSlug?: string) => {
    setBookingProgramSlug(programSlug ?? programs[0]?.slug);
    setBookingOpen(true);
  };

  return (
    <>
      <Navbar onOpenBooking={handleOpenBooking} />
      <main className="flex-1">
        <HeroSection onOpenBooking={handleOpenBooking} />
        <WhySection />
        <AboutSection onOpenBooking={handleOpenBooking} />
        <ProgramsSection
          programs={programs}
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
          onSelectProgram={(slug) => handleOpenBooking(slug)}
        />
        <TestimonialsSection testimonials={testimonials} />
        <FaqSection faqs={faqs} />
        <FinalCtaSection onOpenBooking={handleOpenBooking} />
      </main>
      <Footer />

      {bookingOpen && (
        <BookingModal
          key={bookingProgramSlug ?? "default"}
          isOpen={bookingOpen}
          onClose={() => setBookingOpen(false)}
          programs={programs}
          initialProgramSlug={bookingProgramSlug}
          currency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
        />
      )}
    </>
  );
}
