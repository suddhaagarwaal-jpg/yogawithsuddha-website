import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cancellation & Refund Policy" };

export default function RefundPolicyPage() {
  return (
    <div className="bg-[#FCF8F0] py-16 sm:py-24">
      <article className="mx-auto max-w-3xl px-4 sm:px-6 space-y-5 text-sm leading-relaxed text-[#4D594B]">
        <h1 className="font-display text-4xl font-semibold text-[#1F291E]">
          Cancellation &amp; Refund Policy
        </h1>
        <p>
          Because 1-to-1 coaching slots and India batch places are reserved
          specifically for enrolled clients, please provide at least 24 hours
          notice when requesting to reschedule an individual session.
        </p>
        <p>
          Confirmed duplicate charges or technical payment errors are verified
          against Razorpay transaction records and refunded to the original
          payment method according to Razorpay&apos;s standard settlement
          timelines (typically 5–7 business days).
        </p>
        <p>
          Customised corporate and institutional training proposals include
          bespoke cancellation and rescheduling terms agreed prior to invoice
          confirmation.
        </p>
      </article>
    </div>
  );
}
