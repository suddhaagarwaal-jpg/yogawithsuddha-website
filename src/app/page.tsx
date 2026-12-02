import { HomeClient } from "@/components/HomeClient";
import { FAQS, PROGRAMS, TESTIMONIALS } from "@/data/site-content";
import { getActivePrograms } from "@/lib/booking-service";

export default async function HomePage() {
  const programs = await getActivePrograms().catch(() => PROGRAMS);

  return (
    <HomeClient
      programs={programs}
      testimonials={TESTIMONIALS}
      faqs={FAQS}
    />
  );
}
