import type { Metadata } from "next";
import { TrainingWorkshopsClient } from "@/components/pages/TrainingWorkshopsClient";

export const metadata: Metadata = {
  title: "Personal Growth, Leadership & Corporate Training",
  description:
    "Customised workshops across Personal Development, Communication, Leadership, Professional Etiquette, Emotional Intelligence, Student Development and Corporate Wellness by JCI National Trainer Sudha Agarwaal.",
};

export default function TrainingWorkshopsPage() {
  return <TrainingWorkshopsClient />;
}
