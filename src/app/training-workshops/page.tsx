import type { Metadata } from "next";
import { TrainingWorkshopsClient } from "@/components/pages/TrainingWorkshopsClient";

export const metadata: Metadata = {
  title: "Soft-Skills Training & Workshops",
  description:
    "Selected soft-skills and wellbeing workshops by Suddha Agarwaal, certified national and international soft-skills trainer and JCI National Trainer of India. By enquiry.",
};

export default function TrainingWorkshopsPage() {
  return <TrainingWorkshopsClient />;
}
