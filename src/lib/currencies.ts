export type SupportedCurrency = "USD" | "GBP" | "AUD" | "AED" | "INR";

export interface CurrencyConfig {
  code: SupportedCurrency;
  symbol: string;
  label: string;
  marketLabel: string;
  razorpayEnabledNote: string;
  isUpcomingMarket?: boolean;
}

export const CURRENCIES: Record<SupportedCurrency, CurrencyConfig> = {
  USD: {
    code: "USD",
    symbol: "$",
    label: "USD ($)",
    marketLabel: "United States & International",
    razorpayEnabledNote: "Subject to Razorpay international card activation.",
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    label: "GBP (£)",
    marketLabel: "United Kingdom",
    razorpayEnabledNote: "Subject to Razorpay international card activation.",
  },
  AUD: {
    code: "AUD",
    symbol: "A$",
    label: "AUD (A$)",
    marketLabel: "Australia",
    razorpayEnabledNote: "Subject to Razorpay international card activation.",
  },
  AED: {
    code: "AED",
    symbol: "AED ",
    label: "AED",
    marketLabel: "Dubai / UAE (Upcoming)",
    razorpayEnabledNote:
      "Prepared for upcoming UAE launch; requires Razorpay AED eligibility.",
    isUpcomingMarket: true,
  },
  INR: {
    code: "INR",
    symbol: "₹",
    label: "INR (₹)",
    marketLabel: "India",
    razorpayEnabledNote: "Supported on standard Razorpay India accounts.",
  },
};

export const PRIMARY_CURRENCIES: SupportedCurrency[] = [
  "USD",
  "GBP",
  "AUD",
  "AED",
  "INR",
];

/**
 * Formats an integer minor-unit amount (cents / pence / fils / paise)
 * cleanly for display across international locales.
 */
export function formatMinorCurrency(
  amountMinor: number,
  currency: SupportedCurrency
): string {
  const major = amountMinor / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: major % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    const cfg = CURRENCIES[currency] ?? CURRENCIES.USD;
    return `${cfg.symbol}${major.toFixed(major % 1 === 0 ? 0 : 2)}`;
  }
}

export interface CountryOption {
  name: string;
  dialCode: string;
  defaultCurrency: SupportedCurrency;
  sampleTimezones: string[];
}

export const COUNTRY_OPTIONS: CountryOption[] = [
  {
    name: "United States",
    dialCode: "+1",
    defaultCurrency: "USD",
    sampleTimezones: [
      "America/New_York",
      "America/Chicago",
      "America/Denver",
      "America/Los_Angeles",
    ],
  },
  {
    name: "United Kingdom",
    dialCode: "+44",
    defaultCurrency: "GBP",
    sampleTimezones: ["Europe/London"],
  },
  {
    name: "Australia",
    dialCode: "+61",
    defaultCurrency: "AUD",
    sampleTimezones: [
      "Australia/Sydney",
      "Australia/Melbourne",
      "Australia/Brisbane",
      "Australia/Perth",
    ],
  },
  {
    name: "United Arab Emirates",
    dialCode: "+971",
    defaultCurrency: "AED",
    sampleTimezones: ["Asia/Dubai"],
  },
  {
    name: "Canada",
    dialCode: "+1",
    defaultCurrency: "USD",
    sampleTimezones: ["America/Toronto", "America/Vancouver"],
  },
  {
    name: "Singapore",
    dialCode: "+65",
    defaultCurrency: "USD",
    sampleTimezones: ["Asia/Singapore"],
  },
  {
    name: "India",
    dialCode: "+91",
    defaultCurrency: "INR",
    sampleTimezones: ["Asia/Kolkata"],
  },
  {
    name: "Other Country",
    dialCode: "+",
    defaultCurrency: "USD",
    sampleTimezones: ["UTC"],
  },
];
