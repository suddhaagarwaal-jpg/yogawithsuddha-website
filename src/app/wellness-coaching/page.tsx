import type { Metadata } from "next";
import { WellnessCoachingClient } from "@/components/pages/WellnessCoachingClient";
import { getWellnessCoachingConfig } from "@/lib/platform-store";

export const metadata: Metadata = {
  title: "Holistic Wellness & Lifestyle Coaching",
  description:
    "Personalised 1-to-1 international holistic wellness coaching built around the Suddha 5-Pillar Wellness Method: Mindset, Lifestyle Correction, Yoga, Nutrition Guidance and Breathwork.",
};

export const dynamic = "force-dynamic";

export default async function WellnessCoachingPage() {
  const config = await getWellnessCoachingConfig();
  return <WellnessCoachingClient config={config} />;
}
