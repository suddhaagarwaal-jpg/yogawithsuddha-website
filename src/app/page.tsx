import { HomePlatform } from "@/components/HomePlatform";
import { FAQS } from "@/data/site-content";
import {
  getCredentialsList,
  getTestimonialsList,
  getWellnessCoachingConfig,
} from "@/lib/platform-store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [credentials, testimonials, wellnessConfig] = await Promise.all([
    getCredentialsList(false),
    getTestimonialsList(false),
    getWellnessCoachingConfig(),
  ]);

  return (
    <HomePlatform
      credentials={credentials}
      testimonials={testimonials}
      faqs={FAQS}
      wellnessConfig={wellnessConfig}
    />
  );
}
