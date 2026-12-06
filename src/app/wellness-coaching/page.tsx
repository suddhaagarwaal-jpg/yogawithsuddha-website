import type { Metadata } from "next";
import { WellnessCoachingClient } from "@/components/pages/WellnessCoachingClient";
import { getPricingCatalog } from "@/lib/trial-booking-service";

export const metadata: Metadata = {
  title: "Wellness Coaching & Group Yoga",
  description:
    "20-Hour Personal Wellness Coaching Programme (4 weeks, Mon–Fri), 60-Minute Paid Introductory Session with 7-day fee credit, and International Live Online Group Yoga.",
};

export const dynamic = "force-dynamic";

export default async function WellnessCoachingPage() {
  const catalog = await getPricingCatalog();
  return <WellnessCoachingClient catalog={catalog} />;
}
