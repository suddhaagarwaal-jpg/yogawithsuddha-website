"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";
import { BookingModal } from "@/components/booking/BookingModal";
import { DiscoveryCallModal } from "@/components/booking/DiscoveryCallModal";
import { TrialBookingModal } from "@/components/booking/TrialBookingModal";
import { ConsentBanner } from "@/components/ConsentBanner";
import {
  PageTransition,
  SmoothScrollProvider,
} from "@/components/motion/MotionPrimitives";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  DEFAULT_PRICING_CATALOG,
  detectMarketCountryFromLocale,
  type MarketCountryCode,
  type PricingCatalogConfig,
} from "@/lib/pricing-config";

interface SiteModalContextValue {
  selectedMarket: MarketCountryCode;
  setSelectedMarket: (code: MarketCountryCode) => void;
  pricingCatalog: PricingCatalogConfig;
  openTrialBooking: (overrideMarket?: MarketCountryCode) => void;
  openPrivateBooking: (overrideMarket?: MarketCountryCode) => void;
  openDiscoveryCall: (defaultInterest?: string) => void;
}

const SiteModalContext = createContext<SiteModalContextValue>({
  selectedMarket: "USA",
  setSelectedMarket: () => {},
  pricingCatalog: DEFAULT_PRICING_CATALOG,
  openTrialBooking: () => {},
  openPrivateBooking: () => {},
  openDiscoveryCall: () => {},
});

export function useSiteModals() {
  return useContext(SiteModalContext);
}

const EMPTY_SUBSCRIBE = () => () => {};
const getServerMarket = (): MarketCountryCode => "USA";

export function SiteShell({
  children,
  initialPricingCatalog = DEFAULT_PRICING_CATALOG,
}: {
  children: ReactNode;
  initialPricingCatalog?: PricingCatalogConfig;
}) {
  const detectedMarket = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    detectMarketCountryFromLocale,
    getServerMarket
  );
  const [manualMarket, setManualMarket] = useState<MarketCountryCode | null>(
    null
  );
  const selectedMarket = manualMarket ?? detectedMarket;
  const setSelectedMarket = useCallback((code: MarketCountryCode) => {
    setManualMarket(code);
  }, []);

  const [trialOpen, setTrialOpen] = useState(false);
  const [trialMarket, setTrialMarket] = useState<MarketCountryCode | null>(
    null
  );

  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingMarket, setBookingMarket] = useState<MarketCountryCode | null>(
    null
  );

  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const [discoveryInterest, setDiscoveryInterest] = useState<
    string | undefined
  >(undefined);

  const openTrialBooking = useCallback(
    (overrideMarket?: MarketCountryCode) => {
      setTrialMarket(overrideMarket ?? selectedMarket);
      setTrialOpen(true);
    },
    [selectedMarket]
  );

  const openPrivateBooking = useCallback(
    (overrideMarket?: MarketCountryCode) => {
      setBookingMarket(overrideMarket ?? selectedMarket);
      setBookingOpen(true);
    },
    [selectedMarket]
  );

  const openDiscoveryCall = useCallback((defaultInterest?: string) => {
    setDiscoveryInterest(defaultInterest);
    setDiscoveryOpen(true);
  }, []);

  return (
    <SiteModalContext.Provider
      value={{
        selectedMarket,
        setSelectedMarket,
        pricingCatalog: initialPricingCatalog,
        openTrialBooking,
        openPrivateBooking,
        openDiscoveryCall,
      }}
    >
      <SmoothScrollProvider>
        <SiteHeader
          selectedMarket={selectedMarket}
          onMarketChange={setSelectedMarket}
          onOpenTrialBooking={() => openTrialBooking()}
        />
        <main className="flex-1 pt-[4.5rem] sm:pt-[4.75rem]">
          <PageTransition>{children}</PageTransition>
        </main>
        <SiteFooter />
        <ConsentBanner />
      </SmoothScrollProvider>

      {trialOpen && (
        <TrialBookingModal
          key={trialMarket ?? selectedMarket}
          isOpen={trialOpen}
          onClose={() => setTrialOpen(false)}
          initialMarket={trialMarket ?? selectedMarket}
          trialConfig={initialPricingCatalog.trialSession}
        />
      )}

      {bookingOpen && (
        <BookingModal
          key={bookingMarket ?? selectedMarket}
          isOpen={bookingOpen}
          onClose={() => setBookingOpen(false)}
          initialMarket={bookingMarket ?? selectedMarket}
          privateConfig={initialPricingCatalog.privateCoaching}
        />
      )}

      {discoveryOpen && (
        <DiscoveryCallModal
          key={discoveryInterest ?? "default"}
          isOpen={discoveryOpen}
          onClose={() => setDiscoveryOpen(false)}
          defaultInterest={discoveryInterest}
        />
      )}
    </SiteModalContext.Provider>
  );
}
