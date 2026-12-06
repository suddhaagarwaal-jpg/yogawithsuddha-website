import { HomePlatform } from "@/components/HomePlatform";
import { FAQS } from "@/data/site-content";
import { getPricingCatalog } from "@/lib/trial-booking-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getPricingCatalog();

  return <HomePlatform faqs={FAQS} catalog={catalog} />;
}
