import type { Metadata } from "next";
import { EmotionalWellbeingClient } from "@/components/pages/EmotionalWellbeingClient";

export const metadata: Metadata = {
  title: "Emotional Wellbeing & Mind-Body Support",
  description:
    "Non-clinical emotional wellbeing and mind-body support through gentle yoga, mindfulness, breathwork and healthy daily routines—with clear clinical scope boundaries.",
};

export default function EmotionalWellbeingPage() {
  return <EmotionalWellbeingClient />;
}
