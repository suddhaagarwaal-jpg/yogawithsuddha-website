"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";
import { BookingModal } from "@/components/booking/BookingModal";
import { DiscoveryCallModal } from "@/components/booking/DiscoveryCallModal";
import { ConsentBanner } from "@/components/ConsentBanner";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { PROGRAMS, type ProgramItem } from "@/data/site-content";
import type { SupportedCurrency } from "@/lib/currencies";

interface SiteModalContextValue {
  openDiscoveryCall: (defaultInterest?: string) => void;
  openBooking: (programSlug?: string, currency?: SupportedCurrency) => void;
}

const SiteModalContext = createContext<SiteModalContextValue>({
  openDiscoveryCall: () => {},
  openBooking: () => {},
});

export function useSiteModals() {
  return useContext(SiteModalContext);
}

export function SiteShell({
  children,
  initialPrograms = PROGRAMS,
}: {
  children: ReactNode;
  initialPrograms?: ProgramItem[];
}) {
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const [discoveryInterest, setDiscoveryInterest] = useState<string | undefined>(
    undefined
  );

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingSlug, setBookingSlug] = useState<string | undefined>(
    initialPrograms[0]?.slug
  );
  const [currency, setCurrency] = useState<SupportedCurrency>("USD");

  const openDiscoveryCall = useCallback((defaultInterest?: string) => {
    setDiscoveryInterest(defaultInterest);
    setDiscoveryOpen(true);
  }, []);

  const openBooking = useCallback(
    (programSlug?: string, targetCurrency?: SupportedCurrency) => {
      if (targetCurrency) setCurrency(targetCurrency);
      setBookingSlug(programSlug ?? initialPrograms[0]?.slug);
      setBookingOpen(true);
    },
    [initialPrograms]
  );

  return (
    <SiteModalContext.Provider value={{ openDiscoveryCall, openBooking }}>
      <SiteHeader onOpenDiscoveryCall={openDiscoveryCall} />
      <main className="flex-1 pt-[4.5rem]">{children}</main>
      <SiteFooter />
      <ConsentBanner />

      {discoveryOpen && (
        <DiscoveryCallModal
          key={discoveryInterest ?? "default"}
          isOpen={discoveryOpen}
          onClose={() => setDiscoveryOpen(false)}
          defaultInterest={discoveryInterest}
        />
      )}

      {bookingOpen && (
        <BookingModal
          key={bookingSlug ?? "default"}
          isOpen={bookingOpen}
          onClose={() => setBookingOpen(false)}
          programs={initialPrograms}
          initialProgramSlug={bookingSlug}
          currency={currency}
          onCurrencyChange={setCurrency}
        />
      )}
    </SiteModalContext.Provider>
  );
}
