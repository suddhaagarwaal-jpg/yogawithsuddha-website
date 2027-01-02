import crypto from "crypto";
import {
  CREDENTIALS,
  type CredentialItem,
  DEFAULT_INDIA_MEMBERSHIPS,
  DEFAULT_MEET_SUDDHA_IMAGES,
  DEFAULT_WELLNESS_COACHING_CONFIG,
  DEFAULT_YOGA_BATCHES,
  type MeetSuddhaImagesConfig,
  type MembershipPlanItem,
  PROGRAMS,
  type ProgramItem,
  TESTIMONIALS,
  type TestimonialItem,
  type WellnessCoachingConfig,
  type YogaBatchItem,
} from "@/data/site-content";
import type { SupportedCurrency } from "@/lib/currencies";
import { isDatabaseAvailable, prisma } from "@/lib/prisma";
import { deleteUploadedSiteImageIfManaged } from "@/lib/site-media";
import { deleteUploadedMediaIfManaged } from "@/lib/testimonial-media";

export interface DiscoveryCallRecord {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  country: string;
  whatsappCode: string;
  whatsappNumber: string;
  timezone: string;
  preferredSlot: string;
  preferredDate?: string | null;
  serviceInterest: string;
  goals?: string | null;
  status: string;
  createdAt: string;
}

export interface EnquiryRecord {
  id: string;
  reference: string;
  enquiryType: string;
  fullName: string;
  email: string;
  phone?: string | null;
  country?: string | null;
  organisation?: string | null;
  audienceSize?: string | null;
  deliveryMode?: string | null;
  durationPreference?: string | null;
  moduleCategories?: string[];
  message: string;
  status: string;
  createdAt: string;
}

export interface ClassRegistrationRecord {
  id: string;
  registrationRef: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  batchId?: string | null;
  batchTitle?: string;
  planId?: string | null;
  planName?: string;
  preferredMode: string;
  amountInrMinor: number;
  paymentStatus: string;
  membershipStatus: string;
  attendanceCount: number;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  createdAt: string;
}

interface PreviewPlatformState {
  credentials: CredentialItem[];
  testimonials: TestimonialItem[];
  batches: YogaBatchItem[];
  memberships: MembershipPlanItem[];
  wellnessConfig: WellnessCoachingConfig;
  meetSuddhaImages: MeetSuddhaImagesConfig;
  discoveryCalls: DiscoveryCallRecord[];
  enquiries: EnquiryRecord[];
  classRegistrations: ClassRegistrationRecord[];
}

const globalForPlatform = globalThis as unknown as {
  ywsPlatformState: PreviewPlatformState | undefined;
};

function getPreviewState(): PreviewPlatformState {
  if (!globalForPlatform.ywsPlatformState) {
    globalForPlatform.ywsPlatformState = {
      credentials: [...CREDENTIALS],
      testimonials: [...TESTIMONIALS],
      batches: [...DEFAULT_YOGA_BATCHES],
      memberships: [...DEFAULT_INDIA_MEMBERSHIPS],
      wellnessConfig: { ...DEFAULT_WELLNESS_COACHING_CONFIG },
      meetSuddhaImages: { ...DEFAULT_MEET_SUDDHA_IMAGES },
      discoveryCalls: [],
      enquiries: [],
      classRegistrations: [],
    };
  }
  return globalForPlatform.ywsPlatformState;
}

export function generateShortReference(prefix: string): string {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `${prefix}-${datePart}-${rand}`;
}

export async function getCredentialsList(
  includeUnpublished = false
): Promise<CredentialItem[]> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const list = getPreviewState().credentials;
    return (includeUnpublished ? list : list.filter((c) => c.isPublished)).sort(
      (a, b) => a.sortOrder - b.sortOrder
    );
  }
  const rows = await prisma.credential.findMany({
    where: includeUnpublished ? undefined : { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });
  if (rows.length === 0) return CREDENTIALS;
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    issuer: r.issuer,
    dateLabel: r.dateLabel,
    certificateNo: r.certificateNo ?? undefined,
    description: r.description,
    imageUrl: r.imageUrl ?? undefined,
    isEventPhoto: r.isEventPhoto,
    isPublished: r.isPublished,
    sortOrder: r.sortOrder,
  }));
}

export async function upsertCredentialItem(
  item: Omit<CredentialItem, "id" | "sortOrder"> & {
    id?: string;
    sortOrder?: number;
  }
): Promise<CredentialItem> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const state = getPreviewState();
    if (item.id) {
      const idx = state.credentials.findIndex((c) => c.id === item.id);
      if (idx >= 0) {
        const updated: CredentialItem = {
          ...state.credentials[idx],
          ...item,
          id: item.id,
        };
        state.credentials[idx] = updated;
        return updated;
      }
    }
    const created: CredentialItem = {
      ...item,
      id: `cred-${crypto.randomBytes(4).toString("hex")}`,
      sortOrder: item.sortOrder ?? state.credentials.length + 1,
    };
    state.credentials.push(created);
    return created;
  }

  if (item.id) {
    const updated = await prisma.credential.update({
      where: { id: item.id },
      data: {
        title: item.title,
        category: item.category,
        issuer: item.issuer,
        dateLabel: item.dateLabel,
        certificateNo: item.certificateNo ?? null,
        description: item.description,
        imageUrl: item.imageUrl ?? null,
        isEventPhoto: Boolean(item.isEventPhoto),
        isPublished: item.isPublished,
        sortOrder: item.sortOrder ?? 0,
      },
    });
    return {
      ...updated,
      certificateNo: updated.certificateNo ?? undefined,
      imageUrl: updated.imageUrl ?? undefined,
    };
  }

  const created = await prisma.credential.create({
    data: {
      title: item.title,
      category: item.category,
      issuer: item.issuer,
      dateLabel: item.dateLabel,
      certificateNo: item.certificateNo ?? null,
      description: item.description,
      imageUrl: item.imageUrl ?? null,
      isEventPhoto: Boolean(item.isEventPhoto),
      isPublished: item.isPublished,
      sortOrder: item.sortOrder ?? 100,
    },
  });
  return {
    ...created,
    certificateNo: created.certificateNo ?? undefined,
    imageUrl: created.imageUrl ?? undefined,
  };
}

export async function getWellnessCoachingConfig(): Promise<WellnessCoachingConfig> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    return getPreviewState().wellnessConfig;
  }
  const setting = await prisma.siteSetting.findUnique({
    where: { key: "wellness_coaching_config" },
  });
  if (!setting) return DEFAULT_WELLNESS_COACHING_CONFIG;
  return {
    ...DEFAULT_WELLNESS_COACHING_CONFIG,
    ...(setting.valueJson as Partial<WellnessCoachingConfig>),
  };
}

function normalizeMeetSuddhaImages(
  raw: Partial<MeetSuddhaImagesConfig> | null | undefined
): MeetSuddhaImagesConfig {
  // Photo plan approved 22 Dec 2026: stored values equal to the previous
  // defaults (incl. the unconfirmed online-teaching frame) are treated as
  // unset so the new originals show without an admin edit. Any other
  // admin-chosen image is respected.
  const LEGACY_DEFAULTS = new Set([
    "/images/suddha-intro-frame.jpg",
    "/images/suddha-online-teaching-frame.jpg",
    "/images/studio-plus-online-class.jpg",
    // 26 Dec 2026: Suddha preferred the previous closer seated portrait;
    // distant standing/stretch defaults must not override it.
    "/images/suddha-white-standing.jpg",
    "/images/suddha-stretch-class.jpg",
  ]);
  const rawImg1 =
    typeof raw?.image1Url === "string" ? raw.image1Url.trim() : "";
  const img1 =
    rawImg1 && !LEGACY_DEFAULTS.has(rawImg1)
      ? rawImg1
      : DEFAULT_MEET_SUDDHA_IMAGES.image1Url;

  const rawImg2 =
    raw && "image2Url" in raw && typeof raw.image2Url === "string"
      ? raw.image2Url.trim()
      : "";
  const img2 =
    raw && "image2Url" in raw
      ? rawImg2 && !LEGACY_DEFAULTS.has(rawImg2)
        ? rawImg2
        : rawImg2
          ? DEFAULT_MEET_SUDDHA_IMAGES.image2Url
          : null
      : DEFAULT_MEET_SUDDHA_IMAGES.image2Url;

  return { image1Url: img1, image2Url: img2 };
}

export async function getMeetSuddhaImagesConfig(): Promise<MeetSuddhaImagesConfig> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    return normalizeMeetSuddhaImages(getPreviewState().meetSuddhaImages);
  }
  const setting = await prisma.siteSetting.findUnique({
    where: { key: "meet_suddha_images" },
  });
  if (!setting) return { ...DEFAULT_MEET_SUDDHA_IMAGES };
  return normalizeMeetSuddhaImages(
    setting.valueJson as Partial<MeetSuddhaImagesConfig>
  );
}

export async function updateMeetSuddhaImagesConfig(patch: {
  image1Url?: string | null;
  image2Url?: string | null;
}): Promise<MeetSuddhaImagesConfig> {
  const current = await getMeetSuddhaImagesConfig();
  const next = normalizeMeetSuddhaImages({
    image1Url:
      patch.image1Url !== undefined
        ? patch.image1Url || DEFAULT_MEET_SUDDHA_IMAGES.image1Url
        : current.image1Url,
    image2Url: patch.image2Url !== undefined ? patch.image2Url : current.image2Url,
  });

  if (current.image1Url && current.image1Url !== next.image1Url) {
    await deleteUploadedSiteImageIfManaged(current.image1Url);
  }
  if (current.image2Url && current.image2Url !== next.image2Url) {
    await deleteUploadedSiteImageIfManaged(current.image2Url);
  }

  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    getPreviewState().meetSuddhaImages = next;
    return next;
  }

  await prisma.siteSetting.upsert({
    where: { key: "meet_suddha_images" },
    update: { valueJson: next },
    create: { key: "meet_suddha_images", valueJson: next },
  });
  return next;
}

export async function updateWellnessCoachingConfig(
  patch: Partial<WellnessCoachingConfig>
): Promise<WellnessCoachingConfig> {
  const current = await getWellnessCoachingConfig();
  const next = { ...current, ...patch };
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    getPreviewState().wellnessConfig = next;
    return next;
  }
  await prisma.siteSetting.upsert({
    where: { key: "wellness_coaching_config" },
    update: { valueJson: next },
    create: { key: "wellness_coaching_config", valueJson: next },
  });
  return next;
}

export async function getTestimonialsList(
  includeUnpublished = false
): Promise<TestimonialItem[]> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const list = getPreviewState().testimonials;
    return includeUnpublished
      ? list
      : list.filter((t) => t.isPublished !== false);
  }
  const rows = await prisma.testimonial.findMany({
    where: includeUnpublished ? undefined : { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });
  if (rows.length === 0) return TESTIMONIALS;
  return rows.map((r) => ({
    id: r.id,
    clientName: r.clientName,
    location: r.location,
    programTaken: r.programTaken ?? "",
    quote: r.quote,
    mediaType: (r.mediaType as "text" | "video" | "image") || "text",
    mediaUrl: r.mediaUrl ?? undefined,
    posterUrl: r.posterUrl ?? undefined,
    isPlaceholder: r.isPlaceholder,
    isPublished: r.isPublished,
  }));
}

export async function upsertTestimonialItem(
  item: Omit<TestimonialItem, "id" | "mediaUrl" | "posterUrl"> & {
    id?: string;
    mediaUrl?: string | null;
    posterUrl?: string | null;
  }
): Promise<TestimonialItem> {
  const cleanMediaUrl = item.mediaUrl || undefined;
  const cleanPosterUrl = item.posterUrl || undefined;
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const state = getPreviewState();
    if (item.id) {
      const idx = state.testimonials.findIndex((t) => t.id === item.id);
      if (idx >= 0) {
        const prev = state.testimonials[idx];
        const updated: TestimonialItem = {
          ...prev,
          ...item,
          id: item.id,
          mediaUrl: cleanMediaUrl,
          posterUrl: cleanPosterUrl,
        };
        state.testimonials[idx] = updated;
        if (prev.mediaUrl && prev.mediaUrl !== cleanMediaUrl) {
          await deleteUploadedMediaIfManaged(prev.mediaUrl);
        }
        if (prev.posterUrl && prev.posterUrl !== cleanPosterUrl) {
          await deleteUploadedMediaIfManaged(prev.posterUrl);
        }
        return updated;
      }
    }
    const created: TestimonialItem = {
      ...item,
      mediaUrl: cleanMediaUrl,
      posterUrl: cleanPosterUrl,
      id: `test-${crypto.randomBytes(4).toString("hex")}`,
      isPublished: item.isPublished ?? true,
    };
    state.testimonials.push(created);
    return created;
  }

  if (item.id) {
    const prev = await prisma.testimonial.findUnique({ where: { id: item.id } });
    const updated = await prisma.testimonial.update({
      where: { id: item.id },
      data: {
        clientName: item.clientName,
        location: item.location,
        programTaken: item.programTaken || null,
        quote: item.quote,
        mediaType: item.mediaType,
        mediaUrl: cleanMediaUrl ?? null,
        posterUrl: cleanPosterUrl ?? null,
        isPlaceholder: item.isPlaceholder,
        isPublished: item.isPublished ?? true,
      },
    });
    if (prev?.mediaUrl && prev.mediaUrl !== cleanMediaUrl) {
      await deleteUploadedMediaIfManaged(prev.mediaUrl);
    }
    if (prev?.posterUrl && prev.posterUrl !== cleanPosterUrl) {
      await deleteUploadedMediaIfManaged(prev.posterUrl);
    }
    return {
      ...updated,
      programTaken: updated.programTaken ?? "",
      mediaType: updated.mediaType as "text" | "video" | "image",
      mediaUrl: updated.mediaUrl ?? undefined,
      posterUrl: updated.posterUrl ?? undefined,
    };
  }

  const created = await prisma.testimonial.create({
    data: {
      clientName: item.clientName,
      location: item.location,
      programTaken: item.programTaken || null,
      quote: item.quote,
      mediaType: item.mediaType,
      mediaUrl: cleanMediaUrl ?? null,
      posterUrl: cleanPosterUrl ?? null,
      isPlaceholder: item.isPlaceholder,
      isPublished: item.isPublished ?? true,
    },
  });
  return {
    ...created,
    programTaken: created.programTaken ?? "",
    mediaType: created.mediaType as "text" | "video" | "image",
    mediaUrl: created.mediaUrl ?? undefined,
    posterUrl: created.posterUrl ?? undefined,
  };
}

export async function deleteTestimonialItem(id: string): Promise<void> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const state = getPreviewState();
    const existing = state.testimonials.find((t) => t.id === id);
    state.testimonials = state.testimonials.filter((t) => t.id !== id);
    await deleteUploadedMediaIfManaged(existing?.mediaUrl);
    await deleteUploadedMediaIfManaged(existing?.posterUrl);
    return;
  }

  const existing = await prisma.testimonial.findUnique({ where: { id } });
  if (existing) {
    await prisma.testimonial.delete({ where: { id } });
    await deleteUploadedMediaIfManaged(existing.mediaUrl);
    await deleteUploadedMediaIfManaged(existing.posterUrl);
  }
}

export async function getYogaBatches(
  includeInactive = false
): Promise<YogaBatchItem[]> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const list = getPreviewState().batches;
    return includeInactive ? list : list.filter((b) => b.isActive);
  }
  const rows = await prisma.yogaBatch.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  if (rows.length === 0) return DEFAULT_YOGA_BATCHES;
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    mode: r.mode,
    daysLabel: r.daysLabel,
    timeLabel: r.timeLabel,
    timezone: r.timezone,
    locationLabel: r.locationLabel,
    levelLabel: r.levelLabel,
    instructorNote: r.instructorNote ?? undefined,
    isActive: r.isActive,
  }));
}

export async function upsertYogaBatch(
  batch: Omit<YogaBatchItem, "id"> & { id?: string }
): Promise<YogaBatchItem> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const state = getPreviewState();
    if (batch.id) {
      const idx = state.batches.findIndex((b) => b.id === batch.id);
      if (idx >= 0) {
        const updated = { ...state.batches[idx], ...batch, id: batch.id };
        state.batches[idx] = updated;
        return updated;
      }
    }
    const created: YogaBatchItem = {
      ...batch,
      id: `batch-${crypto.randomBytes(4).toString("hex")}`,
    };
    state.batches.push(created);
    return created;
  }

  if (batch.id) {
    const updated = await prisma.yogaBatch.update({
      where: { id: batch.id },
      data: {
        title: batch.title,
        mode: batch.mode,
        daysLabel: batch.daysLabel,
        timeLabel: batch.timeLabel,
        timezone: batch.timezone,
        locationLabel: batch.locationLabel,
        levelLabel: batch.levelLabel,
        instructorNote: batch.instructorNote ?? null,
        isActive: batch.isActive,
      },
    });
    return {
      ...updated,
      instructorNote: updated.instructorNote ?? undefined,
    };
  }
  const created = await prisma.yogaBatch.create({
    data: {
      title: batch.title,
      mode: batch.mode,
      daysLabel: batch.daysLabel,
      timeLabel: batch.timeLabel,
      timezone: batch.timezone,
      locationLabel: batch.locationLabel,
      levelLabel: batch.levelLabel,
      instructorNote: batch.instructorNote ?? null,
      isActive: batch.isActive,
    },
  });
  return {
    ...created,
    instructorNote: created.instructorNote ?? undefined,
  };
}

export async function getIndiaMemberships(
  includeInactive = false
): Promise<MembershipPlanItem[]> {
  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const list = getPreviewState().memberships;
    return includeInactive ? list : list.filter((p) => p.isActive);
  }
  const rows = await prisma.membershipPlan.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  if (rows.length === 0) return DEFAULT_INDIA_MEMBERSHIPS;
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    durationMonths: r.durationMonths,
    billingLabel: r.billingLabel,
    priceInrMinor: r.priceInrMinor,
    mode: r.mode,
    features: Array.isArray(r.featuresJson)
      ? (r.featuresJson as string[])
      : [],
    isPopular: r.isPopular,
    isActive: r.isActive,
  }));
}

export async function upsertMembershipPlan(
  plan: Omit<MembershipPlanItem, "id" | "slug"> & { id?: string; slug?: string }
): Promise<MembershipPlanItem> {
  const slug =
    plan.slug ||
    `${plan.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${crypto
      .randomBytes(2)
      .toString("hex")}`;

  const dbReady = await isDatabaseAvailable();
  if (!dbReady) {
    const state = getPreviewState();
    if (plan.id) {
      const idx = state.memberships.findIndex((m) => m.id === plan.id);
      if (idx >= 0) {
        const updated = {
          ...state.memberships[idx],
          ...plan,
          id: plan.id,
          slug: state.memberships[idx].slug,
        };
        state.memberships[idx] = updated;
        return updated;
      }
    }
    const created: MembershipPlanItem = {
      ...plan,
      id: `plan-${crypto.randomBytes(4).toString("hex")}`,
      slug,
    };
    state.memberships.push(created);
    return created;
  }

  if (plan.id) {
    const updated = await prisma.membershipPlan.update({
      where: { id: plan.id },
      data: {
        name: plan.name,
        durationMonths: plan.durationMonths,
        billingLabel: plan.billingLabel,
        priceInrMinor: plan.priceInrMinor,
        mode: plan.mode,
        featuresJson: plan.features,
        isPopular: plan.isPopular,
        isActive: plan.isActive,
      },
    });
    return {
      ...updated,
      features: Array.isArray(updated.featuresJson)
        ? (updated.featuresJson as string[])
        : [],
    };
  }
  const created = await prisma.membershipPlan.create({
    data: {
      slug,
      name: plan.name,
      durationMonths: plan.durationMonths,
      billingLabel: plan.billingLabel,
      priceInrMinor: plan.priceInrMinor,
      mode: plan.mode,
      featuresJson: plan.features,
      isPopular: plan.isPopular,
      isActive: plan.isActive,
    },
  });
  return {
    ...created,
    features: Array.isArray(created.featuresJson)
      ? (created.featuresJson as string[])
      : [],
  };
}

export async function createDiscoveryCallRecord(input: {
  fullName: string;
  email: string;
  country: string;
  whatsappCode: string;
  whatsappNumber: string;
  timezone: string;
  preferredSlot: string;
  preferredDate?: string;
  serviceInterest: string;
  goals?: string;
}): Promise<{ record: DiscoveryCallRecord; persistedToDatabase: boolean }> {
  const reference = generateShortReference("CALL");
  const dbReady = await isDatabaseAvailable();
  const fallbackRecord = (): DiscoveryCallRecord => ({
    id: `call_${crypto.randomUUID()}`,
    reference,
    ...input,
    preferredDate: input.preferredDate ?? null,
    goals: input.goals ?? null,
    status: "REQUESTED",
    createdAt: new Date().toISOString(),
  });

  if (!dbReady) {
const record = fallbackRecord();
    getPreviewState().discoveryCalls.unshift(record);
    return { record, persistedToDatabase: false };
  }

  let created;
  try {
    created = await prisma.discoveryCall.create({
      data: {
        reference,
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        country: input.country,
        whatsappCode: input.whatsappCode,
        whatsappNumber: input.whatsappNumber,
        timezone: input.timezone,
        preferredSlot: input.preferredSlot,
        preferredDate: input.preferredDate || null,
        serviceInterest: input.serviceInterest,
        goals: input.goals || null,
      },
    });
  } catch (error) {
    // Save failed after the connectivity probe passed. Report it honestly
    // (persistedToDatabase: false) so the caller can alert by email or
    // show the visitor a real error instead of a false success.
    console.error("Discovery call database save failed:", error);
    const record = fallbackRecord();
    getPreviewState().discoveryCalls.unshift(record);
    return { record, persistedToDatabase: false };
  }

  return {
    record: {
      ...created,
      createdAt: created.createdAt.toISOString(),
    },
    persistedToDatabase: true,
  };
}

export async function createEnquiryRecord(input: {
  enquiryType:
    | "COACHING"
    | "EMOTIONAL_SUPPORT"
    | "CORPORATE_TRAINING"
    | "INDIA_CLASSES"
    | "GENERAL";
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  organisation?: string;
  audienceSize?: string;
  deliveryMode?: string;
  durationPreference?: string;
  moduleCategories?: string[];
  message: string;
}): Promise<{ record: EnquiryRecord; persistedToDatabase: boolean }> {
  const reference = generateShortReference("ENQ");
  const dbReady = await isDatabaseAvailable();

  const fallbackRecord = (): EnquiryRecord => ({
    id: `enq_${crypto.randomUUID()}`,
    reference,
    ...input,
    status: "NEW",
    createdAt: new Date().toISOString(),
  });

  if (!dbReady) {
    const record = fallbackRecord();
    getPreviewState().enquiries.unshift(record);
    return { record, persistedToDatabase: false };
  }

  let created;
  try {
    created = await prisma.enquiry.create({
      data: {
        reference,
        enquiryType: input.enquiryType,
        fullName: input.fullName,
        email: input.email.toLowerCase(),
        phone: input.phone || null,
        country: input.country || null,
        organisation: input.organisation || null,
        audienceSize: input.audienceSize || null,
        deliveryMode: input.deliveryMode || null,
        durationPreference: input.durationPreference || null,
        moduleCategoriesJson: input.moduleCategories ?? [],
        message: input.message,
      },
    });
  } catch (error) {
    console.error("Enquiry database save failed:", error);
    const record = fallbackRecord();
    getPreviewState().enquiries.unshift(record);
    return { record, persistedToDatabase: false };
  }

  return {
    record: {
      ...created,
      moduleCategories: Array.isArray(created.moduleCategoriesJson)
        ? (created.moduleCategoriesJson as string[])
        : [],
      createdAt: created.createdAt.toISOString(),
    },
    persistedToDatabase: true,
  };
}

export async function getProgramsWithOverrides(): Promise<ProgramItem[]> {
  const [wellnessConfig, dbReady] = await Promise.all([
    getWellnessCoachingConfig(),
    isDatabaseAvailable(),
  ]);

  let programs: ProgramItem[] = PROGRAMS;
  if (dbReady) {
    const rows = await prisma.program.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length > 0) {
      programs = rows.map((r) => ({
        slug: r.slug,
        name: r.name,
        tagline: r.tagline,
        durationLabel: r.durationLabel,
        scheduleInfo: r.scheduleInfo,
        suitableFor: r.suitableFor,
        features: Array.isArray(r.featuresJson)
          ? (r.featuresJson as string[])
          : [],
        pricesMinor: r.pricesJson as Record<SupportedCurrency, number>,
        isRecommended: r.isRecommended,
        isPlaceholder: r.isPlaceholder,
      }));
    }
  }

  return programs.map((p) => {
    if (p.slug === "holistic-wellness-coaching") {
      return {
        ...p,
        name: wellnessConfig.title,
        tagline: wellnessConfig.subtitle,
        pricesMinor: {
          ...p.pricesMinor,
          USD: wellnessConfig.priceUsdMinor,
          GBP: wellnessConfig.priceGbpMinor,
          AUD: wellnessConfig.priceAudMinor,
          INR: wellnessConfig.priceInrMinor,
        },
      };
    }
    return p;
  });
}

export async function getAdminDashboardSnapshot() {
  const dbReady = await isDatabaseAvailable();
  const [
    credentials,
    testimonials,
    batches,
    memberships,
    wellnessConfig,
    meetSuddhaImages,
  ] = await Promise.all([
    getCredentialsList(true),
    getTestimonialsList(true),
    getYogaBatches(true),
    getIndiaMemberships(true),
    getWellnessCoachingConfig(),
    getMeetSuddhaImagesConfig(),
  ]);

  if (!dbReady) {
    const state = getPreviewState();
    return {
      databaseConnected: false,
      credentials,
      testimonials,
      batches,
      memberships,
      wellnessConfig,
      meetSuddhaImages,
      discoveryCalls: state.discoveryCalls,
      enquiries: state.enquiries,
      classRegistrations: state.classRegistrations,
      bookings: [],
    };
  }

  const [discoveryCalls, enquiries, classRegistrations, bookings] =
    await Promise.all([
      prisma.discoveryCall.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.enquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.classRegistration.findMany({
        include: { batch: true, plan: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
      prisma.booking.findMany({
        include: { customer: true, payments: true },
        orderBy: { createdAt: "desc" },
        take: 50,
      }),
    ]);

  return {
    databaseConnected: true,
    credentials,
    testimonials,
    batches,
    memberships,
    wellnessConfig,
    meetSuddhaImages,
    discoveryCalls: discoveryCalls.map((d) => ({
      ...d,
      createdAt: d.createdAt.toISOString(),
    })),
    enquiries: enquiries.map((e) => ({
      ...e,
      moduleCategories: Array.isArray(e.moduleCategoriesJson)
        ? (e.moduleCategoriesJson as string[])
        : [],
      createdAt: e.createdAt.toISOString(),
    })),
    classRegistrations: classRegistrations.map((c) => ({
      ...c,
      batchTitle: c.batch?.title,
      planName: c.plan?.name,
      createdAt: c.createdAt.toISOString(),
    })),
    bookings: bookings.map((b) => ({
      id: b.id,
      bookingReference: b.bookingReference,
      customerName: b.customer.fullName,
      email: b.customer.email,
      country: b.customer.country,
      programName: b.programName,
      currency: b.currency,
      amountMinor: b.amountMinor,
      status: b.status,
      createdAt: b.createdAt.toISOString(),
    })),
  };
}

export { getPreviewState };
