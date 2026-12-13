import { HomePlatform } from "@/components/HomePlatform";
import { FAQS } from "@/data/site-content";
import { getCredentialsList, getTestimonialsList } from "@/lib/platform-store";
import { getPricingCatalog } from "@/lib/trial-booking-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [catalog, testimonials, credentials] = await Promise.all([
    getPricingCatalog(),
    getTestimonialsList(false),
    getCredentialsList(false),
  ]);
  const verifiedOnly = testimonials.filter((t) => !t.isPlaceholder);

  return (
    <HomePlatform
      faqs={FAQS}
      catalog={catalog}
      testimonials={verifiedOnly}
      credentials={credentials}
    />
  );
}
