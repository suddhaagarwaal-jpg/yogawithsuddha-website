import type { SupportedCurrency } from "@/lib/currencies";

export type MarketCountryCode = "USA" | "UK" | "AUSTRALIA" | "UAE" | "INDIA";

export interface CountryMarketMeta {
  code: MarketCountryCode;
  label: string;
  countryName: string;
  currency: SupportedCurrency;
  dialCode: string;
  defaultTimezone: string;
}

export const MARKET_COUNTRIES: Record<MarketCountryCode, CountryMarketMeta> = {
  USA: {
    code: "USA",
    label: "USA",
    countryName: "United States",
    currency: "USD",
    dialCode: "+1",
    defaultTimezone: "America/New_York",
  },
  UK: {
    code: "UK",
    label: "UK",
    countryName: "United Kingdom",
    currency: "GBP",
    dialCode: "+44",
    defaultTimezone: "Europe/London",
  },
  AUSTRALIA: {
    code: "AUSTRALIA",
    label: "Australia",
    countryName: "Australia",
    currency: "AUD",
    dialCode: "+61",
    defaultTimezone: "Australia/Sydney",
  },
  UAE: {
    code: "UAE",
    label: "UAE / Dubai",
    countryName: "United Arab Emirates",
    currency: "AED",
    dialCode: "+971",
    defaultTimezone: "Asia/Dubai",
  },
  INDIA: {
    code: "INDIA",
    label: "India",
    countryName: "India",
    currency: "INR",
    dialCode: "+91",
    defaultTimezone: "Asia/Kolkata",
  },
};

export const MARKET_COUNTRY_LIST: CountryMarketMeta[] = [
  MARKET_COUNTRIES.USA,
  MARKET_COUNTRIES.UK,
  MARKET_COUNTRIES.AUSTRALIA,
  MARKET_COUNTRIES.UAE,
  MARKET_COUNTRIES.INDIA,
];

export interface PrivateCoachingConfig {
  title: string;
  subtitle: string;
  weeksDuration: number;
  sessionsPerWeek: number;
  totalSessions: number;
  sessionDurationMin: number;
  scheduleSummary: string;
  pricesMinor: Record<MarketCountryCode, number>;
  features: string[];
}

export interface TrialSessionConfig {
  title: string;
  description: string;
  durationMin: number;
  pricesMinor: Record<MarketCountryCode, number>;
  creditPolicyEnabled: boolean;
  creditWindowDays: number;
  oneTrialPerNewClient: boolean;
}

export interface InternationalGroupConfig {
  title: string;
  subtitle: string;
  sessionDurationMin: number;
  istSlots: Array<{ id: string; label: string; startIst: string; endIst: string }>;
  oneMonthPricesMinor: Record<Exclude<MarketCountryCode, "INDIA">, number>;
  threeMonthPricesMinor: Record<Exclude<MarketCountryCode, "INDIA">, number>;
}

export interface IndiaGroupBatchConfig {
  id: string;
  title: string;
  timeIst: string;
  genderRestriction: "UNISEX" | "FEMALE_ONLY";
  offlineOneMonthInrMinor: number;
  offlineThreeMonthsInrMinor: number;
  onlineOneMonthAvailable: boolean;
  onlineOneMonthInrMinor: number | null;
  onlineThreeMonthsInrMinor: number;
  locationLabel: string;
  isActive: boolean;
}

export interface PricingCatalogConfig {
  privateCoaching: PrivateCoachingConfig;
  trialSession: TrialSessionConfig;
  internationalGroup: InternationalGroupConfig;
  indiaGroupBatches: IndiaGroupBatchConfig[];
}

export const DEFAULT_PRICING_CATALOG: PricingCatalogConfig = {
  privateCoaching: {
    title: "20-Hour Personal Wellness Coaching Programme",
    subtitle:
      "A structured 4-week, online one-to-one coaching journey (Monday to Friday, 20 sessions of 60 minutes) built around the Suddha 5-Pillar Wellness Method.",
    weeksDuration: 4,
    sessionsPerWeek: 5,
    totalSessions: 20,
    sessionDurationMin: 60,
    scheduleSummary: "Monday to Friday • 5 sessions per week • 4 weeks",
    pricesMinor: {
      USA: 49900, // $499 USD
      UK: 49900, // £499 GBP
      AUSTRALIA: 74900, // A$749 AUD
      UAE: 189900, // AED 1,899
      INDIA: 4199900, // ₹41,999 INR
    },
    features: [
      "20 live online 1-to-1 sessions (60 minutes each, Monday–Friday for 4 weeks)",
      "Personalised integration of Mindset, Lifestyle Correction, Yoga & Movement, Food & Nutrition Guidance, and Breathwork & Pranayama",
      "Progress check-ins across all 4 weeks within holistic wellness coaching scope",
      "Introductory trial fee credited in full when enrolling within 7 calendar days",
    ],
  },
  trialSession: {
    title: "Book a 60-Minute Introductory Session with Suddha",
    description:
      "Experience a personalised introductory session with Suddha. Discuss your wellness goals, experience the coaching approach and understand whether the programme is suitable for you.",
    durationMin: 60,
    pricesMinor: {
      USA: 2500, // $25 USD
      UK: 2000, // £20 GBP
      AUSTRALIA: 3500, // A$35 AUD
      UAE: 9900, // AED 99
      INDIA: 149900, // ₹1,499 INR
    },
    creditPolicyEnabled: true,
    creditWindowDays: 7,
    oneTrialPerNewClient: true,
  },
  internationalGroup: {
    title: "International Live Online Group Yoga",
    subtitle:
      "Live, interactive 60-minute online group yoga classes scheduled at fixed Indian Standard Time batches—converted automatically to your local timezone.",
    sessionDurationMin: 60,
    istSlots: [
      {
        id: "ist-7am",
        label: "7:00 AM – 8:00 AM IST",
        startIst: "07:00",
        endIst: "08:00",
      },
      {
        id: "ist-11am",
        label: "11:00 AM – 12:00 PM IST",
        startIst: "11:00",
        endIst: "12:00",
      },
    ],
    oneMonthPricesMinor: {
      USA: 3900, // $39 USD
      UK: 2900, // £29 GBP
      AUSTRALIA: 4900, // A$49 AUD
      UAE: 14900, // AED 149
    },
    threeMonthPricesMinor: {
      USA: 9900, // $99 USD
      UK: 7500, // £75 GBP
      AUSTRALIA: 12900, // A$129 AUD
      UAE: 39900, // AED 399
    },
  },
  indiaGroupBatches: [
    {
      id: "india-7am-unisex",
      title: "Morning Group Yoga Batch (Unisex)",
      timeIst: "7:00 AM – 8:00 AM IST",
      genderRestriction: "UNISEX",
      offlineOneMonthInrMinor: 80000, // ₹800
      offlineThreeMonthsInrMinor: 180000, // ₹1,800
      onlineOneMonthAvailable: false,
      onlineOneMonthInrMinor: null,
      onlineThreeMonthsInrMinor: 180000, // ₹1,800
      locationLabel: "Ahmedabad Studio (Offline) / Live Zoom (Online)",
      isActive: true,
    },
    {
      id: "india-11am-women",
      title: "Mid-Morning Women's Group Yoga Batch",
      timeIst: "11:00 AM – 12:00 PM IST",
      genderRestriction: "FEMALE_ONLY",
      offlineOneMonthInrMinor: 80000, // ₹800
      offlineThreeMonthsInrMinor: 180000, // ₹1,800
      onlineOneMonthAvailable: false,
      onlineOneMonthInrMinor: null,
      onlineThreeMonthsInrMinor: 180000, // ₹1,800
      locationLabel: "Ahmedabad Studio (Offline) / Live Zoom (Online)",
      isActive: true,
    },
  ],
};

/**
 * Formats fixed currency amounts cleanly without live FX conversion.
 */
export function formatFixedPrice(
  amountMinor: number,
  currency: SupportedCurrency
): string {
  const major = amountMinor / 100;
  if (currency === "AUD") {
    return `A$${major.toLocaleString("en-AU", { maximumFractionDigits: 0 })}`;
  }
  if (currency === "AED") {
    return `AED ${major.toLocaleString("en-AE", { maximumFractionDigits: 0 })}`;
  }
  if (currency === "INR") {
    return `₹${major.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
  }
  if (currency === "GBP") {
    return `£${major.toLocaleString("en-GB", { maximumFractionDigits: 0 })}`;
  }
  return `$${major.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function detectMarketCountryFromLocale(): MarketCountryCode {
  if (typeof window === "undefined") return "USA";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz === "Asia/Kolkata" || tz === "Asia/Calcutta") return "INDIA";
    if (tz === "Europe/London") return "UK";
    if (tz.startsWith("Australia/")) return "AUSTRALIA";
    if (tz === "Asia/Dubai") return "UAE";
    if (tz.startsWith("America/")) return "USA";
  } catch {
    // fallback
  }
  return "USA";
}
