import type { Metadata } from "next";
import { IndiaYogaClassesClient } from "@/components/pages/IndiaYogaClassesClient";
import { getPricingCatalog } from "@/lib/trial-booking-service";

export const metadata: Metadata = {
  title: "India Yoga Classes — Online & Studio Batches",
  description:
    "India Group Yoga classes at 7:00 AM IST (Unisex) and 11:00 AM IST (Female Only) across Offline and Online options.",
};

export const dynamic = "force-dynamic";

export default async function IndiaYogaClassesPage() {
  const catalog = await getPricingCatalog();
  return <IndiaYogaClassesClient batches={catalog.indiaGroupBatches} />;
}
