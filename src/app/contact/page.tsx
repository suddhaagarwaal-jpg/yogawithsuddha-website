import type { Metadata } from "next";
import { ContactPageClient } from "@/components/pages/ContactPageClient";

export const metadata: Metadata = {
  title: "Contact & Discovery Call",
  description:
    "Book a timezone-aware Discovery Call or send an enquiry to Suddha Agarwaal for coaching, corporate workshops or India yoga classes.",
};

export default function ContactPage() {
  return <ContactPageClient />;
}
