import { PrismaClient } from "@prisma/client";
import {
  CREDENTIALS,
  DEFAULT_INDIA_MEMBERSHIPS,
  DEFAULT_WELLNESS_COACHING_CONFIG,
  DEFAULT_YOGA_BATCHES,
  FAQS,
  PROGRAMS,
  TESTIMONIALS,
} from "../src/data/site-content";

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

  for (let i = 0; i < CREDENTIALS.length; i++) {
    const c = CREDENTIALS[i];
    await prisma.credential.upsert({
      where: { id: c.id },
      update: {
        title: c.title,
        category: c.category,
        issuer: c.issuer,
        dateLabel: c.dateLabel,
        certificateNo: c.certificateNo ?? null,
        description: c.description,
        imageUrl: c.imageUrl ?? null,
        isEventPhoto: Boolean(c.isEventPhoto),
        isPublished: c.isPublished,
        sortOrder: c.sortOrder,
      },
      create: {
        id: c.id,
        title: c.title,
        category: c.category,
        issuer: c.issuer,
        dateLabel: c.dateLabel,
        certificateNo: c.certificateNo ?? null,
        description: c.description,
        imageUrl: c.imageUrl ?? null,
        isEventPhoto: Boolean(c.isEventPhoto),
        isPublished: c.isPublished,
        sortOrder: c.sortOrder,
      },
    });
  }

  for (let i = 0; i < DEFAULT_YOGA_BATCHES.length; i++) {
    const b = DEFAULT_YOGA_BATCHES[i];
    await prisma.yogaBatch.upsert({
      where: { id: b.id },
      update: {
        title: b.title,
        mode: b.mode,
        daysLabel: b.daysLabel,
        timeLabel: b.timeLabel,
        timezone: b.timezone,
        locationLabel: b.locationLabel,
        levelLabel: b.levelLabel,
        instructorNote: b.instructorNote ?? null,
        isActive: b.isActive,
        sortOrder: i,
      },
      create: {
        id: b.id,
        title: b.title,
        mode: b.mode,
        daysLabel: b.daysLabel,
        timeLabel: b.timeLabel,
        timezone: b.timezone,
        locationLabel: b.locationLabel,
        levelLabel: b.levelLabel,
        instructorNote: b.instructorNote ?? null,
        isActive: b.isActive,
        sortOrder: i,
      },
    });
  }

  for (let i = 0; i < DEFAULT_INDIA_MEMBERSHIPS.length; i++) {
    const m = DEFAULT_INDIA_MEMBERSHIPS[i];
    await prisma.membershipPlan.upsert({
      where: { slug: m.slug },
      update: {
        name: m.name,
        durationMonths: m.durationMonths,
        billingLabel: m.billingLabel,
        priceInrMinor: m.priceInrMinor,
        mode: m.mode,
        featuresJson: m.features,
        isPopular: m.isPopular,
        isActive: m.isActive,
        sortOrder: i,
      },
      create: {
        id: m.id,
        slug: m.slug,
        name: m.name,
        durationMonths: m.durationMonths,
        billingLabel: m.billingLabel,
        priceInrMinor: m.priceInrMinor,
        mode: m.mode,
        featuresJson: m.features,
        isPopular: m.isPopular,
        isActive: m.isActive,
        sortOrder: i,
      },
    });
  }

  await prisma.siteSetting.upsert({
    where: { key: "wellness_coaching_config" },
    update: { valueJson: DEFAULT_WELLNESS_COACHING_CONFIG },
    create: {
      key: "wellness_coaching_config",
      valueJson: DEFAULT_WELLNESS_COACHING_CONFIG,
    },
  });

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
