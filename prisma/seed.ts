import { PrismaClient } from "@prisma/client";
import { FAQS, PROGRAMS, TESTIMONIALS } from "../src/data/site-content";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Yoga with Suddha MySQL database...");

  for (let i = 0; i < PROGRAMS.length; i++) {
    const p = PROGRAMS[i];
    await prisma.program.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        tagline: p.tagline,
        durationLabel: p.durationLabel,
        scheduleInfo: p.scheduleInfo,
        suitableFor: p.suitableFor,
        featuresJson: p.features,
        pricesJson: p.pricesMinor,
        isRecommended: p.isRecommended,
        isPlaceholder: p.isPlaceholder,
        sortOrder: i,
      },
      create: {
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        durationLabel: p.durationLabel,
        scheduleInfo: p.scheduleInfo,
        suitableFor: p.suitableFor,
        featuresJson: p.features,
        pricesJson: p.pricesMinor,
        isRecommended: p.isRecommended,
        isPlaceholder: p.isPlaceholder,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < TESTIMONIALS.length; i++) {
    const t = TESTIMONIALS[i];
    await prisma.testimonial.upsert({
      where: { id: t.id },
      update: {
        clientName: t.clientName,
        location: t.location,
        programTaken: t.programTaken,
        quote: t.quote,
        mediaType: t.mediaType,
        mediaUrl: t.mediaUrl ?? null,
        posterUrl: t.posterUrl ?? null,
        isPlaceholder: t.isPlaceholder,
        sortOrder: i,
      },
      create: {
        id: t.id,
        clientName: t.clientName,
        location: t.location,
        programTaken: t.programTaken,
        quote: t.quote,
        mediaType: t.mediaType,
        mediaUrl: t.mediaUrl ?? null,
        posterUrl: t.posterUrl ?? null,
        isPlaceholder: t.isPlaceholder,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < FAQS.length; i++) {
    const f = FAQS[i];
    await prisma.faq.upsert({
      where: { id: f.id },
      update: {
        question: f.question,
        answer: f.answer,
        sortOrder: i,
      },
      create: {
        id: f.id,
        question: f.question,
        answer: f.answer,
        sortOrder: i,
      },
    });
  }

  console.log("Seeding complete.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
