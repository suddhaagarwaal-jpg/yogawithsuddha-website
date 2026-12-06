"use client";

import { Globe2 } from "lucide-react";
import {
  MARKET_COUNTRIES,
  MARKET_COUNTRY_LIST,
  type MarketCountryCode,
} from "@/lib/pricing-config";

interface CountrySelectorProps {
  value: MarketCountryCode;
  onChange: (code: MarketCountryCode) => void;
  compact?: boolean;
}

export function CountrySelector({
  value,
  onChange,
  compact = false,
}: CountrySelectorProps) {
  return (
    <div
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#547C50]/25 bg-[#FFFDF8] ${
        compact ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"
      }`}
    >
      <Globe2 className="h-3.5 w-3.5 shrink-0 text-[#547C50]" />
      <label htmlFor="market-country-select" className="sr-only">
        Select your country for pricing
      </label>
      <select
        id="market-country-select"
        value={value}
        onChange={(e) => onChange(e.target.value as MarketCountryCode)}
        className="bg-transparent font-semibold text-[#2E5228] focus:outline-none cursor-pointer"
      >
        {MARKET_COUNTRY_LIST.map((m) => (
          <option key={m.code} value={m.code}>
            {m.label} ({m.currency})
          </option>
        ))}
      </select>
      {!compact && (
        <span className="hidden text-xs text-[#4D594B] sm:inline">
          • Showing {MARKET_COUNTRIES[value].currency} pricing
        </span>
      )}
    </div>
  );
}
