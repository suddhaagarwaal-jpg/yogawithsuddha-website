import type { Metadata } from "next";
import { IndiaYogaClassesClient } from "@/components/pages/IndiaYogaClassesClient";
import {
  getIndiaMemberships,
  getYogaBatches,
} from "@/lib/platform-store";

export const metadata: Metadata = {
  title: "India Yoga Classes — Online & Studio Batches",
  description:
    "Join daily online and offline yoga classes in India with flexible IST batch timings and monthly or multi-month memberships.",
};

export const dynamic = "force-dynamic";

export default async function IndiaYogaClassesPage() {
  const [batches, plans] = await Promise.all([
    getYogaBatches(false),
    getIndiaMemberships(false),
  ]);

  return <IndiaYogaClassesClient batches={batches} plans={plans} />;
}
