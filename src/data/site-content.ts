import type { SupportedCurrency } from "@/lib/currencies";

/**
 * ============================================================================
 * YOGA WITH SUDDHA — CENTRAL PLATFORM CONTENT & EDITABLE DEFAULTS
 * ============================================================================
 * Founder: Suddha Agarwaal | Brand: Yoga with Suddha
 * All editable pricing, batches, credentials, and testimonials can also be
 * managed live via the /admin dashboard when MySQL (or preview store) is active.
 */

export type CredentialCategoryKey =
  | "YOGA_WELLNESS"
  | "LEADERSHIP_TRAINING"
  | "COACHING_MINDSET"
  | "MEDITATION_PRACTICE";

export interface CredentialItem {
  id: string;
  title: string;
  category: CredentialCategoryKey;
  issuer: string;
  dateLabel: string;
  certificateNo?: string;
  description: string;
  imageUrl?: string;
  isEventPhoto?: boolean;
  isPublished: boolean;
  sortOrder: number;
}

export interface ProgramItem {
  slug: string;
  name: string;
  tagline: string;
  durationLabel: string;
  scheduleInfo: string;
  suitableFor: string;
  features: string[];
  pricesMinor: Record<SupportedCurrency, number>;
  isRecommended: boolean;
  isPlaceholder: boolean;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  location: string;
  programTaken: string;
  quote: string;
  mediaType: "text" | "video" | "image";
  mediaUrl?: string;
  posterUrl?: string;
  isPlaceholder: boolean;
  isPublished?: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface TrainingModuleCategory {
  id: string;
  title: string;
  subtitle: string;
  modules: string[];
}

export interface YogaBatchItem {
  id: string;
  title: string;
  mode: "ONLINE" | "OFFLINE" | "HYBRID";
  daysLabel: string;
  timeLabel: string;
  timezone: string;
  locationLabel: string;
  levelLabel: string;
  instructorNote?: string;
  isActive: boolean;
}

export interface MembershipPlanItem {
  id: string;
  slug: string;
  name: string;
  durationMonths: number;
  billingLabel: string;
  priceInrMinor: number;
  mode: "ONLINE" | "OFFLINE" | "HYBRID";
  features: string[];
  isPopular: boolean;
  isActive: boolean;
}

export interface WellnessCoachingConfig {
  title: string;
  subtitle: string;
  priceUsdMinor: number;
  priceGbpMinor: number;
  priceAudMinor: number;
  priceInrMinor: number;
  isPriceEditableNote: string;
  durationNote: string;
  includedPillars: string[];
}

export type MeetSuddhaImagesConfig = {
  image1Url: string;
  image2Url: string | null;
};

export const DEFAULT_MEET_SUDDHA_IMAGES: MeetSuddhaImagesConfig = {
  image1Url: "/images/suddha-meet-seated-white.jpg",
  image2Url: "/images/class-strength-wide.jpg",
};

export const BRAND_CONTACT = {
  brandName: "Yoga with Suddha",
  founderName: "Suddha Agarwaal",
  tagline:
    "Yoga Trainer | Life Coach | Wellness & Personal Development Professional | JCI National Trainer of India",
  experienceYears: "15 Years",
  domain: "yogawithsuddha.com",
  email: "suddhaagarwaal@gmail.com",
  secondaryEmail: "sudhahagarwal@gmail.com",
  emailIsPlaceholder: false,
  whatsappDisplay: "+91 9428360206",
  whatsappHref: "https://wa.me/919428360206",
  instagramUrl: "https://instagram.com/yogawithsuddha",
  instagramHandle: "@yogawithsuddha",
  youtubeUrl: "https://www.youtube.com/@YogaWithSuddhaOfficial",
  youtubeHandle: "@YogaWithSuddhaOfficial",
  // Verified 17 Dec 2026: Google Business Profile "Yoga with Suddha"
  // (ISCON Platinum, Bopal, Ahmedabad) showed 4.9 stars from 77 reviews.
  // "75+" stays honest as the count grows; re-check the rating periodically.
  googleReviewsUrl: "https://share.google/dcgVa4ePJX3ytMFJq",
  googleRating: "4.9",
  googleReviewCountLabel: "75+",
  socialsArePlaceholder: false,
};

export const HERO_CONTENT = {
  headline: "A Healthier You. A More Balanced Life. A Stronger You.",
  subheadline:
    "Discover a more mindful and balanced way forward through personalised yoga, holistic wellness, lifestyle coaching, mindset development and professional learning.",
  primaryCta: "Book a Discovery Call",
  secondaryCta: "Explore Programmes",
  tertiaryCta: "Enquire About Training",
  heroImage: "/images/suddha-white-calm.jpg",
  heroImageAlt:
    "Suddha Agarwaal in white practice clothing with a calm smile",
};

export const TRUST_HIGHLIGHTS = [
  {
    value: "15 Years",
    label: "Coaching & Training Experience in Wellness & Personal Development",
  },
  {
    value: "JCI India",
    label: "Awarded National Trainer of JCI India (2015)",
  },
  {
    value: "312 Hours",
    label: "Yoga Teacher's Training Programme • Therapeutic & Pranayama",
  },
  {
    value: "Global & India",
    label: "International 1-to-1 Coaching & India Yoga Classes",
  },
];

export const FIVE_PILLARS = [
  {
    number: "01",
    title: "Mindset",
    summary:
      "Cultivating clarity, positive self-awareness and steady emotional habits so healthy choices feel natural rather than forced.",
  },
  {
    number: "02",
    title: "Lifestyle Correction",
    summary:
      "Aligning sleep rhythms, daily structure, screen rest, posture and energy management with practical routines you can sustain.",
  },
  {
    number: "03",
    title: "Yoga & Movement",
    summary:
      "Thoughtful postures, props-supported mobility and steady strength tailored to your body's comfort and long-term flexibility.",
  },
  {
    number: "04",
    title: "Food & Nutrition Guidance",
    summary:
      "Practical, mindful nourishment habits and balanced everyday eating guidance within holistic wellness coaching scope.",
  },
  {
    number: "05",
    title: "Breathwork & Pranayama",
    summary:
      "Intentional breathing and relaxation techniques that quiet mental restlessness, support focus and restore nervous-system calm.",
  },
];

export const SERVICE_DIVISIONS = [
  {
    id: "wellness-coaching",
    badge: "Division 01 • International Flagship",
    title: "Holistic Wellness & Lifestyle Coaching",
    description:
      "Personalised 1-to-1 coaching uniting the Suddha 5-Pillar Wellness Method—mindset, lifestyle habits, movement, mindful nutrition guidance and breathwork.",
    ctaLabel: "Explore Wellness Coaching",
    href: "/wellness-coaching",
  },
  {
    id: "emotional-wellbeing",
    badge: "Division 02 • Non-Clinical Mind-Body Support",
    title: "Emotional Wellbeing & Mind-Body Support",
    description:
      "Gentle, structured non-clinical lifestyle support through mindful movement, meditation, breathwork and grounding routines for everyday stress and emotional balance.",
    ctaLabel: "Explore Mind-Body Support",
    href: "/emotional-wellbeing",
  },
  {
    id: "personal-growth",
    badge: "Division 03 • JCI National Trainer",
    title: "Personal Growth, Leadership & Training",
    description:
      "Selected soft-skills and wellbeing workshops for individuals, institutions and organisations, by enquiry.",
    ctaLabel: "Explore Training & Workshops",
    href: "/training-workshops",
  },
];

export const DEFAULT_WELLNESS_COACHING_CONFIG: WellnessCoachingConfig = {
  title: "1-to-1 Holistic Wellness & Lifestyle Coaching",
  subtitle:
    "Personalised international coaching built around the Suddha 5-Pillar Wellness Method. Programme duration and session structure are tailored and finalised during your discovery call.",
  priceUsdMinor: 49900,
  priceGbpMinor: 49900,
  priceAudMinor: 74900,
  priceInrMinor: 4199900,
  isPriceEditableNote:
    "Indicative premium coaching fee (approximately $499 / £499). Final duration and session cadence are confirmed after your Free Discovery Call.",
  durationNote:
    "Final duration, session frequency and inclusions are confirmed personally once your goals are assessed.",
  includedPillars: [
    "Personalised wellness consultation",
    "Yoga and movement guidance",
    "Mindset and habit development",
    "Food and lifestyle guidance within professional scope",
    "Breathwork and meditation practices",
    "Progress reviews",
    "Personalised coaching support",
  ],
};

export const ABOUT_CONTENT = {
  heading: "Meet Suddha Agarwaal",
  subtitle:
    "Yoga Trainer | Life Coach | Wellness & Personal Development Professional | JCI National Trainer of India",
  paragraphs: [
    "Namaste! I am Suddha Agarwaal, founder of Yoga with Suddha, bringing 15 years of coaching and training experience across holistic wellness, mindset development and personal growth.",
    "My work integrates authentic yoga practice, breathwork and meditation with practical life coaching and leadership training—allowing me to support individuals seeking physical vitality as well as professionals, students and organisations pursuing clarity and resilience.",
    "I believe lasting transformation is never only physical. It grows when mindset, daily lifestyle habits, movement, mindful nourishment and breath work in harmony.",
    "Whether guiding an international 1-to-1 coaching client, leading a gentle wellness batch in India, or facilitating a leadership workshop as a National Trainer of JCI India, my focus remains warmth, authenticity and steady personal attention.",
  ],
  highlights: [
    "15 Years of Coaching & Training Experience",
    "JCI National Trainer of India",
    "312-Hour Yoga Teacher Training",
    "Holistic 5-Pillar Methodology",
  ],
  portraitImage: "/images/suddha-guru-purnima-smiling.jpg",
  portraitAlt: "Suddha Agarwaal smiling warmly at her Ahmedabad studio",
  practiceGallery: [
    {
      src: "/images/suddha-king-pigeon-original.jpg",
      alt: "Suddha Agarwaal in an advanced seated yoga pose",
      caption: "Flexibility & Focus",
    },
    {
      src: "/images/class-strength-wide.jpg",
      alt: "A large group of women practising breathwork together in Suddha Agarwaal's Ahmedabad class",
      caption: "Breathwork & Calm",
    },
    {
      src: "/images/suddha-tree-pose-yellow.jpg",
      alt: "Suddha Agarwaal smiling in tree pose wearing yellow",
      caption: "Balance & Joy",
    },
    {
      src: "/images/suddha-stick-support-teaching.jpg",
      alt: "Suddha Agarwaal personally assisting a student with stick support",
      caption: "Personal Attention",
    },
  ],
  introVideo: {
    mp4Src: "/videos/suddha-intro.mp4",
    movSrc: "/videos/suddha-intro.mov",
    posterSrc: "/images/suddha-intro-poster.png",
    caption: "A personal welcome message from Suddha Agarwaal",
  },
};

export const CREDENTIAL_CATEGORIES: Record<
  CredentialCategoryKey,
  { title: string; subtitle: string; note?: string }
> = {
  YOGA_WELLNESS: {
    title: "Yoga & Wellness Education",
    subtitle:
      "Formal yoga teacher training, therapeutic hormone-balance coursework and props-assisted alignment training.",
  },
  LEADERSHIP_TRAINING: {
    title: "Leadership & Professional Training",
    subtitle:
      "National trainer certification, leadership graduation and organisational training milestones.",
  },
  COACHING_MINDSET: {
    title: "Coaching, Mindset & Personal Development",
    subtitle:
      "Mindset mastery, personal capability training and foundational workshops.",
  },
  MEDITATION_PRACTICE: {
    title: "Meditation & Personal Practice",
    subtitle:
      "Personal contemplative immersion and spiritual learning practices.",
    note: "Items in this section represent personal meditative practice and spiritual learning rather than formal professional teaching certifications.",
  },
};

export const CREDENTIALS: CredentialItem[] = [
  // A. Yoga & Wellness Education
  {
    id: "cred-aadarsh-ytt",
    title: "The Yoga Teacher's Training Programme (312 Hours)",
    category: "YOGA_WELLNESS",
    issuer: "Aadarsh Amdavad, Ahmedabad",
    dateLabel: "1 July 2022 (Training: 22 Nov 2021 – 14 May 2022)",
    description:
      "Completed 312 hours covering primary knowledge of Yoga Asanas, Pranayam, Therapeutic Yoga, Yoga Parichay and Jivan Darshan, passing the May 2022 examination.",
    imageUrl: "/images/certificates/aadarsh-amdavad-original.jpg",
    isPublished: true,
    sortOrder: 1,
  },
  {
    id: "cred-yog-namaste-100h",
    title: "100 Hours Yoga Teacher Training Program",
    category: "YOGA_WELLNESS",
    issuer: "Yog Namaste Academy",
    dateLabel: "Traditional Yoga Teacher Training (100-hour credit)",
    certificateNo: "Enrolment No. 700000110",
    description:
      "Completed the Traditional Yoga Teacher Training Program (100-hour credit) and graduated as a qualified yoga teacher, observing professional conduct and yogic values.",
    imageUrl: "/images/certificates/yog-namaste-100h.jpg",
    isPublished: true,
    sortOrder: 2,
  },
  {
    id: "cred-iias-thyroid",
    title: "Thyroid Reversal Certificate Program",
    category: "YOGA_WELLNESS",
    issuer:
      "IIAS School of Yoga / All India Yoga & Naturopathy Council (Regn. No. AIYNCC0227)",
    dateLabel: "10 December 2025",
    certificateNo: "Regn. No. AIYNCC0227",
    description:
      "Holistic Thyroid Healing & Hormone Balance Certificate Program covering yoga therapy, Ayurveda, nutrition, lifestyle modification and naturopathy.",
    imageUrl: "/images/certificates/iias-thyroid.jpg",
    isPublished: true,
    sortOrder: 3,
  },
  {
    id: "cred-gyanish-props",
    title: "Props Yoga Certification Course",
    category: "YOGA_WELLNESS",
    issuer: "Gyanish Yoga Studio",
    dateLabel: "18–19 December 2025",
    description:
      "Certificate of Completion for the Props Yoga Certification Course focusing on accessible, prop-supported posture alignment.",
    imageUrl: "/images/certificates/gyanish-props-original.jpg",
    isPublished: true,
    sortOrder: 4,
  },

  // B. Leadership & Professional Training
  {
    id: "cred-jci-national-trainer",
    title: "National Trainer of JCI India",
    category: "LEADERSHIP_TRAINING",
    issuer: "Junior Chamber International – India (Zone VII)",
    dateLabel: "12 April 2015",
    certificateNo: "Graduation No. NT/1092/15",
    description:
      "Graduated in the National Train the Trainer Seminar and awarded the status of \"National Trainer of JCI India\".",
    imageUrl: "/images/certificates/jci-national-trainer-original.jpg",
    isPublished: true,
    sortOrder: 5,
  },
  {
    id: "cred-jci-graduation",
    title: "Junior Chamber International – India Graduation Certificate",
    category: "LEADERSHIP_TRAINING",
    issuer: "Junior Chamber International – India",
    dateLabel: "6 March 2022",
    certificateNo: "003052",
    description:
      "Confirms successful graduation from Junior Chamber International – India and leadership skills acquired through training and leadership opportunities.",
    imageUrl: "/images/certificates/jci-graduation.jpg",
    isPublished: true,
    sortOrder: 6,
  },
  {
    id: "cred-nalanda",
    title: "Nalandian – JCI India Leadership Training Workshop",
    category: "LEADERSHIP_TRAINING",
    issuer:
      "NALANDA – National Academy of Leadership And Administration (Hosted by JCI Sivakasi Dynamic)",
    dateLabel: "12–15 August 2014",
    description:
      "Graduated the JCI India Leadership Training Workshop at Coimbatore under the National Academy of Leadership And Administration.",
    imageUrl: "/images/certificates/nalanda-straight.jpg",
    isPublished: true,
    sortOrder: 7,
  },
  {
    id: "cred-iild-speed",
    title: "SPEED – Entrepreneur Training Program",
    category: "LEADERSHIP_TRAINING",
    issuer: "Indian Institute of Learning and Development (IILD)",
    dateLabel: "20 November 2015",
    description:
      "Certificate of Completion for successfully completing the Entrepreneur Training Program SPEED (Batch 2015–2016).",
    imageUrl: "/images/certificates/speed-iild-straight.jpg",
    isPublished: true,
    sortOrder: 8,
  },
  {
    id: "cred-jci-nttts-photo",
    title: "JCI NTTTS 2015 (North) – Training Event Photograph",
    category: "LEADERSHIP_TRAINING",
    issuer: "JCI India / Hosted by JCI Jodhpur Metro Zone V",
    dateLabel: "9–12 April 2015",
    description:
      "Archival training cohort photograph from the National Train the Trainer Seminar (North) at Marugarh Resort, Jodhpur (journey highlight, not a separate qualification).",
    imageUrl: "/images/certificates/jci-nttts-2015-straight.jpg",
    isEventPhoto: true,
    isPublished: true,
    sortOrder: 9,
  },

  // C. Coaching, Mindset & Personal Development
  {
    id: "cred-silva",
    title: "Mind Control Basic Lecture Series 101 thru 404",
    category: "COACHING_MINDSET",
    issuer: "Silva International, Inc. (Laredo, Texas, U.S.A.)",
    dateLabel: "25 December 2014",
    certificateNo: "AMD/L/14/5",
    description:
      "Certificate confirming satisfactory completion of the Silva Mind Control Basic Lecture Series 101 through 404.",
    imageUrl: "/images/certificates/silva-mind-control.jpg",
    isPublished: true,
    sortOrder: 10,
  },
  {
    id: "cred-nuviscoach",
    title: "Superior Capabilities Installed",
    category: "COACHING_MINDSET",
    issuer:
      "nuvisCOACH (Accredited by GREE Singapore & International NLP Forum)",
    dateLabel: "Verified Certificate",
    description:
      "Certificate issued by nuvisCOACH confirming completion of capability installation coaching modules.",
    imageUrl: "/images/certificates/nuviscoach-straight.jpg",
    isPublished: true,
    sortOrder: 11,
  },
  {
    id: "cred-hypnosis-workshop",
    title: "Two-Day Workshop: Self-Improvement through Hypnosis & Self Hypnosis",
    category: "COACHING_MINDSET",
    issuer: "League of Controlling Mind & Body, Mumbai",
    dateLabel: "13 June 2010",
    description:
      "Workshop participation certificate in self-improvement through focused relaxation and self-hypnosis.",
    imageUrl: "/images/certificates/hypnosis-league-straight.jpg",
    isPublished: false,
    sortOrder: 12,
  },
  {
    id: "cred-sneh-desai",
    title: "Mind Power Lecture Participation",
    category: "COACHING_MINDSET",
    issuer: "Fan Club – Dr. Sneh Desai (Ahmedabad)",
    dateLabel: "December 2011",
    description:
      "Participation certificate from the Mind Power seminar conducted in Ahmedabad.",
    imageUrl: "/images/certificates/fan-club-sneh-desai-straight.jpg",
    isPublished: false,
    sortOrder: 13,
  },

  // D. Meditation & Personal Practice
  {
    id: "cred-vipassana",
    title: "Two Residential 10-Day Vipassana Meditation Courses",
    category: "MEDITATION_PRACTICE",
    issuer: "Personal Practice & Spiritual Learning",
    dateLabel: "Completed Residential Courses",
    description:
      "Completed two silent 10-day residential Vipassana meditation retreats as part of ongoing personal mindfulness and spiritual discipline (not presented as a teaching certification).",
    isPublished: true,
    sortOrder: 14,
  },
  {
    id: "cred-osho",
    title: "Osho Meditation Practitioner",
    category: "MEDITATION_PRACTICE",
    issuer: "Personal Practice & Spiritual Learning",
    dateLabel: "Ongoing Practice",
    description:
      "Long-term personal engagement with active and silent Osho meditation practices.",
    isPublished: true,
    sortOrder: 15,
  },
  {
    id: "cred-aol",
    title: "Art of Living – Sudarshan Kriya Practice",
    category: "MEDITATION_PRACTICE",
    issuer: "Personal Practice & Spiritual Learning",
    dateLabel: "Personal Breathwork Practice",
    description:
      "Personal training and practice in Sudarshan Kriya breathwork and meditative awareness.",
    isPublished: true,
    sortOrder: 16,
  },
];

export const TRAINING_CATEGORIES: TrainingModuleCategory[] = [
  {
    id: "communication-skills",
    title: "Communication & Presence",
    subtitle: "Speak clearly, listen well and present with confidence.",
    modules: ["Effective Communication", "Public Speaking & Presentation", "Professional Etiquette"],
  },
  {
    id: "leadership-development",
    title: "Leadership & Teamwork",
    subtitle: "Practical leadership for teams, institutions and community groups.",
    modules: ["Leadership Skills", "Team Building & Decision-Making", "Conflict Management"],
  },
  {
    id: "personal-development",
    title: "Confidence & Personal Effectiveness",
    subtitle: "Focus, habits and composure for everyday performance.",
    modules: ["Self-Confidence & Goal Setting", "Time Management", "Emotional Intelligence & Resilience"],
  },
  {
    id: "corporate-wellness",
    title: "Workplace & Student Wellbeing",
    subtitle: "Gentle mind-body resets for workdays and student life.",
    modules: ["Desk Yoga & Mindful Breaks", "Breath Awareness & Stress Management", "Student Focus & Exam Confidence"],
  },
];

export const TRAINING_AUDIENCES = [
  "Individuals",
  "Schools & Colleges",
  "Companies & Organisations",
  "Community Groups",
];

export const DEFAULT_YOGA_BATCHES: YogaBatchItem[] = [
  {
    id: "batch-morning-online",
    title: "Morning Energising Yoga & Pranayama",
    mode: "ONLINE",
    daysLabel: "Monday – Friday",
    timeLabel: "6:30 AM – 7:30 AM IST",
    timezone: "Asia/Kolkata",
    locationLabel: "Live Interactive Zoom Session",
    levelLabel: "All Levels & Beginners Welcome",
    instructorNote: "Batch timing confirmed on enquiry",
    isActive: true,
  },
  {
    id: "batch-midmorning-ladies",
    title: "Mid-Morning Mobility & Balance Batch",
    mode: "HYBRID",
    daysLabel: "Monday – Friday",
    timeLabel: "10:00 AM – 11:00 AM IST",
    timezone: "Asia/Kolkata",
    locationLabel: "Studio (Ahmedabad) + Live Online",
    levelLabel: "Gentle to Intermediate",
    instructorNote: "Studio address and batch timing confirmed on enquiry",
    isActive: true,
  },
  {
    id: "batch-evening-relax",
    title: "Evening Unwind, Props & Breathwork",
    mode: "ONLINE",
    daysLabel: "Monday – Friday",
    timeLabel: "6:30 PM – 7:30 PM IST",
    timezone: "Asia/Kolkata",
    locationLabel: "Live Interactive Zoom Session",
    levelLabel: "Stress Relief & Flexibility",
    instructorNote: "Batch timing confirmed on enquiry",
    isActive: true,
  },
];

export const DEFAULT_INDIA_MEMBERSHIPS: MembershipPlanItem[] = [
  {
    id: "plan-india-1m",
    slug: "india-monthly-membership",
    name: "Monthly Yoga Membership",
    durationMonths: 1,
    billingLabel: "1 Month • Editable Fee",
    priceInrMinor: 250000, // ₹2,500 editable placeholder
    mode: "ONLINE",
    features: [
      "Live guided daily batch access (Mon–Fri)",
      "Asana, pranayama & guided relaxation",
      "Posture adaptations for beginners & 35–70 age group",
      "Plan pricing and batch slots confirmed on enquiry",
    ],
    isPopular: false,
    isActive: true,
  },
  {
    id: "plan-india-3m",
    slug: "india-quarterly-membership",
    name: "Quarterly Consistency Plan",
    durationMonths: 3,
    billingLabel: "3 Months • Editable Fee",
    priceInrMinor: 650000, // ₹6,500 editable placeholder
    mode: "HYBRID",
    features: [
      "Full access to chosen online or studio batch",
      "Progressive flexibility, balance & habit support",
      "Periodic progress check-in with Suddha Agarwaal",
      "Plan pricing and features confirmed on enquiry",
    ],
    isPopular: true,
    isActive: true,
  },
  {
    id: "plan-india-6m",
    slug: "india-half-yearly-membership",
    name: "6-Month Holistic Transformation Plan",
    durationMonths: 6,
    billingLabel: "6 Months • Editable Fee",
    priceInrMinor: 1200000, // ₹12,000 editable placeholder
    mode: "HYBRID",
    features: [
      "6 months of guided practice & routine consistency",
      "Switch flexibly between online & available studio batches",
      "Mindful breathing, meditation & lifestyle alignment",
      "Plan pricing and features confirmed on enquiry",
    ],
    isPopular: false,
    isActive: true,
  },
];

export const PROGRAMS: ProgramItem[] = [
  {
    slug: "holistic-wellness-coaching",
    name: "1-to-1 Holistic Wellness & Lifestyle Coaching",
    tagline:
      "Flagship international personalised coaching built on the Suddha 5-Pillar Wellness Method.",
    durationLabel: "Tailored Duration (Confirmed on Call)",
    scheduleInfo: "Timezone-aligned 1-to-1 online coaching",
    suitableFor:
      "International & Indian clients seeking personalised guidance across mindset, movement, lifestyle, nutrition & breathwork.",
    features: [
      "Personalised wellness consultation",
      "Yoga, movement & breathwork guidance",
      "Mindset & lifestyle habit correction",
      "Progress reviews & ongoing personal support",
    ],
    pricesMinor: {
      USD: 49900,
      GBP: 49900,
      AUD: 74900,
      AED: 189900,
      INR: 4199900,
    },
    isRecommended: true,
    isPlaceholder: false,
  },
  {
    slug: "emotional-wellbeing-support",
    name: "Emotional Wellbeing & Mind-Body Support",
    tagline:
      "Gentle non-clinical yoga, breathwork, mindfulness and daily routine guidance for calm and balance.",
    durationLabel: "Discovery Call First",
    scheduleInfo: "Compassionate, paced 1-to-1 support",
    suitableFor:
      "Adults navigating everyday stress, overwhelm or emotional fatigue alongside non-clinical wellness habits.",
    features: [
      "Gentle yoga & grounding movement",
      "Breathwork & guided relaxation",
      "Sustainable sleep & daily routine support",
      "Clear referral path to clinical care when needed",
    ],
    pricesMinor: {
      USD: 49900,
      GBP: 49900,
      AUD: 74900,
      AED: 189900,
      INR: 4199900,
    },
    isRecommended: false,
    isPlaceholder: true,
  },
  {
    slug: "india-yoga-classes",
    name: "India Online & Studio Yoga Classes",
    tagline:
      "Structured group yoga & pranayama batches across flexible morning and evening IST timings.",
    durationLabel: "1, 3 or 6 Months (Editable)",
    scheduleInfo: "Live Online & Offline Studio Batches",
    suitableFor:
      "Participants in India looking for steady daily practice, mobility, posture strength and mindful living.",
    features: [
      "Morning, mid-morning & evening batch options",
      "Monthly & multi-month membership plans",
      "Beginners & 35–70 friendly pacing",
      "Managed attendance & batch flexibility",
    ],
    pricesMinor: {
      USD: 4900,
      GBP: 3900,
      AUD: 7500,
      AED: 18000,
      INR: 250000,
    },
    isRecommended: false,
    isPlaceholder: true,
  },
];

export const TESTIMONIALS: TestimonialItem[] = [];

export const FAQS: FaqItem[] = [
  {
    id: "faq-beginners",
    question: "I am a beginner and my body feels stiff. Can I still join?",
    answer:
      "Yes, you are welcome exactly as you are. Sessions are thoughtfully paced for beginners and returning practitioners, including if you cannot sit on the floor comfortably yet. With 15 years of coaching experience and props-assisted yoga training, postures and breathing practices are adapted to your comfort level — nothing is forced.",
  },
  {
    id: "faq-international",
    question: "Can I join from the USA, UK, Australia or UAE?",
    answer:
      "Yes. International 1-to-1 Wellness Coaching and Discovery Calls are designed specifically across US, UK, Australian, UAE and Indian timezones. The group batches run at 7:00 AM and 11:00 AM India time (IST) — for example, 7:00 AM IST is the previous evening in New York and lunchtime in Sydney, while 11:00 AM IST is 9:30 AM in Dubai. These equivalents shift by an hour when daylight-saving clocks change, and your local time is shown when you register.",
  },
  {
    id: "faq-discovery-call",
    question: "What happens during the Free Discovery Call?",
    answer:
      "It is a focused, relaxed conversation to understand your current routine, physical comfort, stress levels and personal goals—so you can see if the Suddha 5-Pillar Wellness Method fits your needs before enrolling.",
  },
  {
    id: "faq-emotional-wellbeing",
    question:
      "Is your Emotional Wellbeing support a clinical therapy or medical treatment?",
    answer:
      "No. Emotional Wellbeing & Mind-Body Support offers non-clinical lifestyle practices—gentle movement, breathwork, mindfulness and daily routine support. It is not psychological therapy, psychiatric care or a substitute for professional medical diagnosis or treatment.",
  },
  {
    id: "faq-camera",
    question: "Do I need to keep my camera on during online sessions?",
    answer:
      "Keeping your camera on helps Suddha see your posture and guide you personally, which is the heart of these live sessions. If you are uncomfortable on a particular day, tell Suddha at the start — you will never be forced, and she will still guide you by voice.",
  },
  {
    id: "faq-medical-care",
    question: "Can yoga replace my doctor or my medicines?",
    answer:
      "No. Yoga with Suddha supports your lifestyle, mobility, stress and sleep alongside your medical care — it does not diagnose, treat or replace your doctor's advice or prescribed medicines. Please continue your medical treatment and tell Suddha about any health condition so your practice can be adapted safely.",
  },
  {
    id: "faq-corporate",
    question:
      "Can schools, colleges or companies book customised training workshops?",
    answer:
      "Yes. As a National Trainer of JCI India, Suddha facilitates workshops across personal development, communication, leadership, professional etiquette, student effectiveness and corporate wellness—both online and on-site. Use the 'Request a Training Proposal' form for a tailored proposal.",
  },
  {
    id: "faq-india-classes",
    question: "How do the India Yoga Classes work?",
    answer:
      "You can join live online batches or studio batches across morning, mid-morning and evening timings. Monthly and multi-month plans are available, and batch timings and current fees are confirmed when you enquire.",
  },
  {
    id: "faq-equipment",
    question: "What equipment do I need for online sessions?",
    answer:
      "A comfortable yoga mat, a quiet space to stretch, a stable internet connection and a laptop, tablet or phone. A cushion, strap or yoga blocks can also be helpful if you enjoy prop-supported alignment.",
  },
  {
    id: "faq-payment",
    question: "How do I pay from outside India?",
    answer:
      "Trial and program prices are shown in your country's currency (USD, GBP, AUD or AED) and payment is taken securely through Razorpay at booking. If checkout does not accept your card or currency, please message us on WhatsApp before paying anywhere else and we will help you complete your booking safely.",
  },
];

export const COACHING_PROCESS_STEPS = [
  {
    step: "01",
    title: "Book a Free Discovery Call",
    description:
      "Choose a convenient slot in your local timezone to discuss your lifestyle, comfort level and wellness goals.",
  },
  {
    step: "02",
    title: "Personalised Assessment & Plan",
    description:
      "Together we map how the 5-Pillar Wellness Method—mindset, lifestyle, movement, food guidance and breathwork—fits your daily routine.",
  },
  {
    step: "03",
    title: "Guided Live Practice & Habits",
    description:
      "Engage in attentive 1-to-1 sessions (or group classes in India) with practical posture adaptations and steady habit building.",
  },
  {
    step: "04",
    title: "Progress Reviews & Continuity",
    description:
      "Regular check-ins help refine your practice as your energy, flexibility and confidence grow.",
  },
];
