import type { Metadata } from "next";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { getTestimonialsList } from "@/lib/platform-store";

export const metadata: Metadata = {
  title: "Client Testimonials",
  description:
    "Authentic reflections from Yoga with Suddha coaching clients, India yoga students and workshop participants.",
};

export const dynamic = "force-dynamic";

export default async function TestimonialsPage() {
  const testimonials = await getTestimonialsList(false);
  const verifiedOnly = testimonials.filter((t) => !t.isPlaceholder);

  return (
    <div className="bg-[#FCF8F0]">
      <TestimonialsSection testimonials={verifiedOnly} />
    </div>
  );
}
