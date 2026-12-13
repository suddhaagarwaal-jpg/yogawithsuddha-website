"use client";

import { Cookie, X } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const CONSENT_KEY = "yws_analytics_consent";

function subscribeConsent(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

function getNeedsConsentSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return !localStorage.getItem(CONSENT_KEY);
  } catch {
    return false;
  }
}

export function ConsentBanner() {
  const [dismissed, setDismissed] = useState(false);
  const needsConsent = useSyncExternalStore(
    subscribeConsent,
    getNeedsConsentSnapshot,
    () => false
  );
  const visible = needsConsent && !dismissed;

  if (!visible) return null;

  const choose = (choice: "accepted" | "essential_only") => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage failures
    }
    setDismissed(true);
  };

  return (
    <aside
      aria-label="Cookie and analytics consent"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl rounded-2xl border border-[#82927A]/30 bg-[#FFFEFA]/96 p-4 shadow-xl backdrop-blur-md sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <div className="flex items-start gap-3">
        <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-[#82927A]" />
        <p className="text-xs leading-relaxed text-[#4A5750]">
          We use essential storage for booking state and optional privacy-respecting
          analytics to improve international accessibility. See our{" "}
          <Link
            href="/privacy-policy"
            className="font-semibold text-[#263B32] underline underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
      <div className="mt-3 flex shrink-0 items-center gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => choose("essential_only")}
          className="rounded-full border border-[#82927A]/35 px-3.5 py-1.5 text-xs font-medium text-[#263B32] hover:bg-[#EDE8DD]"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="rounded-full bg-[#263B32] px-4 py-1.5 text-xs font-semibold text-[#F8F6F0] hover:bg-[#1B2B24]"
        >
          Accept Analytics
        </button>
        <button
          type="button"
          onClick={() => choose("essential_only")}
          aria-label="Dismiss consent notice"
          className="rounded-full p-1 text-[#4A5750] hover:bg-[#EDE8DD]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
