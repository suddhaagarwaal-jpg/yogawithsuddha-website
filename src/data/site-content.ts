import type { SupportedCurrency } from "@/lib/currencies";

/**
 * ============================================================================
 * YOGA WITH SUDDHA — SINGLE SOURCE OF TRUTH FOR EDITABLE CONTENT
 * ============================================================================
 * Replace any item marked `isPlaceholder: true` with your official program
 * plans, prices, client testimonials, and contact/social details.
 * No medical claims, fabricated testimonials, or invented credentials appear here.
 */

export interface ProgramItem {
  slug: string;
  name: string;
  tagline: string;
  durationLabel: string;
  scheduleInfo: string;
  suitableFor: string;
  features: string[];
  /**
   * Amounts in minor units (e.g. 9900 = $99.00 USD / £99.00 / A$99.00 / ₹99.00)
   * Update these once your final pricing is ready.
   */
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
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BRAND_CONTACT = {
  brandName: "Yoga with Suddha",
  founderName: "Suddha Agarwaal",
  domain: "yogawithsuddha.com",
  // EDITABLE PLACEHOLDERS — Replace with your active email and social URLs
  email: "hello@yogawithsuddha.com",
  emailIsPlaceholder: true,
  instagramUrl: "https://instagram.com/yogawithsuddha",
  instagramHandle: "@yogawithsuddha",
  youtubeUrl: "https://youtube.com/@yogawithsuddha",
  youtubeHandle: "Yoga with Suddha",
  socialsArePlaceholder: true,
};

export const HERO_CONTENT = {
  headline: "Transform Your Health. Reconnect With Yourself.",
  subheadline:
    "Discover the power of yoga, mindful movement and meditation with personalised guidance from Suddha, an experienced yoga and wellness coach with over 10 years of teaching experience.",
  primaryCta: "Explore My Programs",
  secondaryCta: "Book Your Session",
  heroImage: "/images/suddha-side-angle.jpg",
  heroImageAlt:
    "Suddha Agarwaal practicing Extended Side Angle Pose in a sunlit yoga studio",
};

export const WHY_BENEFITS = [
  {
    id: "mindful-movement",
    title: "Mindful Movement",
    description:
      "Improve flexibility, strength and body awareness through thoughtful, accessible postures adapted to your pace.",
    iconName: "Sparkles" as const,
  },
  {
    id: "stress-management",
    title: "Stress Management",
    description:
      "Learn breathing and relaxation techniques to support mental well-being and bring calm to busy days.",
    iconName: "Wind" as const,
  },
  {
    id: "healthy-lifestyle",
    title: "Healthy Lifestyle",
    description:
      "Develop sustainable daily habits through consistent yoga practice and mindful living.",
    iconName: "Sun" as const,
  },
  {
    id: "personal-guidance",
    title: "Personal Guidance",
    description:
      "Receive guidance and support based on your individual goals, comfort level and everyday routine.",
    iconName: "HeartHandshake" as const,
  },
];

export const ABOUT_CONTENT = {
  heading: "Meet Your Yoga Coach — Suddha Agarwaal",
  paragraphs: [
    "Namaste! I am Suddha Agarwaal, a yoga trainer and life coach with over 10 years of experience.",
    "My passion is helping people reconnect with their bodies, calm their minds and create healthier lifestyles through yoga, mindful movement, breathing practices and meditation.",
    "I believe that good health is not just about physical fitness. It is about creating harmony between the body, mind and everyday life.",
    "My mission is to make the wisdom of yoga accessible to people across the world and help them live healthier, more energetic and balanced lives.",
  ],
  highlights: [
    "10+ Years of Experience",
    "Personalised Guidance",
    "Online Yoga Coaching",
    "Holistic Wellness Approach",
  ],
  ctaLabel: "Begin Your Journey With Me",
  portraitImage: "/images/suddha-meditation-clean.jpg",
  portraitAlt:
    "Suddha Agarwaal seated in calm meditation for Yoga with Suddha",
  practiceGallery: [
    {
      src: "/images/suddha-lunge.jpg",
      alt: "Suddha practicing a low lunge posture on a sage mat in a sunlit oak studio",
      caption: "Mobility & Strength",
    },
    {
      src: "/images/suddha-forward-fold.jpg",
      alt: "Suddha practicing a standing forward fold posture with mindful alignment",
      caption: "Flexibility & Alignment",
    },
    {
      src: "/images/suddha-side-angle.jpg",
      alt: "Suddha practicing an extended side-angle posture in natural daylight",
      caption: "Balance & Focus",
    },
  ],
  introVideo: {
    mp4Src: "/videos/suddha-intro.mp4",
    movSrc: "/videos/suddha-intro.mov",
    posterSrc: "/images/suddha-intro-poster.png",
    caption: "A personal welcome message from Suddha Agarwaal",
  },
};

/**
 * EDITABLE PROGRAM PLACEHOLDERS
 * Replace `name`, `durationLabel`, `scheduleInfo`, `suitableFor`, `features`,
 * and `pricesMinor` with your exact plans before launching live payments.
 * Set `isPlaceholder: false` once finalised. Set `isRecommended: true` ONLY
 * on the plan you intentionally want highlighted.
 */
export const PROGRAMS: ProgramItem[] = [
  {
    slug: "foundation-placeholder",
    name: "[Program 1 — Editable Plan Name]",
    tagline:
      "Placeholder summary — replace with your introductory or group online yoga program description.",
    durationLabel: "[Duration: e.g., 4 Weeks]",
    scheduleInfo: "[Schedule: Replace with live session frequency & format]",
    suitableFor:
      "[Suitable for: Replace with who this plan is designed for, e.g., beginners building consistency]",
    features: [
      "[Placeholder Feature 1 — e.g., Live guided yoga & pranayama sessions]",
      "[Placeholder Feature 2 — e.g., Beginner-friendly posture modifications]",
      "[Placeholder Feature 3 — e.g., Timezone-friendly slots for USA, UK & Australia]",
      "[Placeholder Feature 4 — Replace with your actual program inclusions]",
    ],
    pricesMinor: {
      USD: 7900,
      GBP: 6500,
      AUD: 11900,
      AED: 29000,
      INR: 499900,
    },
    isRecommended: false,
    isPlaceholder: true,
  },
  {
    slug: "personalised-coaching-placeholder",
    name: "[Program 2 — Editable Plan Name]",
    tagline:
      "Placeholder summary — replace with your personalised 1-on-1 or holistic lifestyle coaching plan.",
    durationLabel: "[Duration: e.g., 8 or 12 Weeks]",
    scheduleInfo: "[Schedule: Replace with 1-on-1 or small-group cadence]",
    suitableFor:
      "[Suitable for: Replace with who benefits most, e.g., adults 35–70 seeking personalised attention]",
    features: [
      "[Placeholder Feature 1 — e.g., Individual wellness goal consultation]",
      "[Placeholder Feature 2 — e.g., Customised yoga, breathing & relaxation routine]",
      "[Placeholder Feature 3 — e.g., Ongoing personal guidance & check-ins]",
      "[Placeholder Feature 4 — Replace with your actual coaching inclusions]",
    ],
    pricesMinor: {
      USD: 19900,
      GBP: 15900,
      AUD: 29900,
      AED: 73000,
      INR: 1299900,
    },
    isRecommended: false,
    isPlaceholder: true,
  },
  {
    slug: "continuity-membership-placeholder",
    name: "[Program 3 — Editable Plan Name]",
    tagline:
      "Placeholder summary — replace with your ongoing monthly or seasonal wellness membership details.",
    durationLabel: "[Duration: e.g., Monthly / Quarterly]",
    scheduleInfo: "[Schedule: Replace with weekly class options]",
    suitableFor:
      "[Suitable for: Replace with ideal participants seeking steady daily habits]",
    features: [
      "[Placeholder Feature 1 — e.g., Consistent weekly movement & mindfulness]",
      "[Placeholder Feature 2 — e.g., Guided breathing & meditation practices]",
      "[Placeholder Feature 3 — e.g., Supportive habit-building guidance]",
      "[Placeholder Feature 4 — Replace with your actual membership benefits]",
    ],
    pricesMinor: {
      USD: 11900,
      GBP: 9500,
      AUD: 17900,
      AED: 43500,
      INR: 799900,
    },
    isRecommended: false,
    isPlaceholder: true,
  },
];

/**
 * EDITABLE TESTIMONIAL PLACEHOLDERS
 * Zero fabricated client names, quotes, ratings, or results.
 * Replace these entries with verified client feedback, photos, or videos.
 */
export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "placeholder-testimonial-1",
    clientName: "[Client Name — Placeholder]",
    location: "[City, USA — Replace]",
    programTaken: "[Program Name — Replace]",
    quote:
      "Editable placeholder for a verified client reflection. Replace this text with a genuine story in your own client's words describing how your guidance supported their routine, comfort, or calm.",
    mediaType: "text",
    isPlaceholder: true,
  },
  {
    id: "placeholder-testimonial-2",
    clientName: "[Client Name — Placeholder]",
    location: "[City, UK — Replace]",
    programTaken: "[Program Name — Replace]",
    quote:
      "Editable placeholder for a verified client video or written testimonial. When you upload a client video file to /public/videos/, update mediaType to 'video' and set mediaUrl.",
    mediaType: "text",
    isPlaceholder: true,
  },
  {
    id: "placeholder-testimonial-3",
    clientName: "[Client Name — Placeholder]",
    location: "[City, Australia — Replace]",
    programTaken: "[Program Name — Replace]",
    quote:
      "Editable placeholder for an international client journey. Replace with authentic feedback once you are ready to publish your client stories.",
    mediaType: "text",
    isPlaceholder: true,
  },
];

export const FAQS: FaqItem[] = [
  {
    id: "faq-beginners",
    question: "Is your yoga program suitable for beginners?",
    answer:
      "Yes. Sessions are thoughtfully paced and welcoming for beginners as well as returning practitioners. Postures and breathing practices are adapted to your current comfort and flexibility, with clear step-by-step guidance.",
  },
  {
    id: "faq-international",
    question: "Can I join from the USA, UK or Australia?",
    answer:
      "Absolutely. Yoga with Suddha is designed for international clients across the USA, UK, Australia, and other regions. During booking, your local timezone is captured so we can coordinate session timings that fit your daily schedule.",
  },
  {
    id: "faq-live-online",
    question: "Do you provide live online yoga sessions?",
    answer:
      "Yes. Coaching and classes are conducted live online so you receive real-time attention, posture cues, and personal support from the comfort of your home.",
  },
  {
    id: "faq-equipment",
    question: "What equipment do I need?",
    answer:
      "You only need a comfortable yoga mat, a quiet space where you can stretch freely, a stable internet connection, and a laptop, tablet, or phone. A cushion or folded blanket can be helpful for seated comfort.",
  },
  {
    id: "faq-choose-program",
    question: "How do I choose the right yoga program?",
    answer:
      "Consider your personal goals, weekly availability, and whether you prefer guided group rhythm or personalised one-to-one coaching. If you are unsure, you can leave a note in the booking form or reach out before enrolling.",
  },
  {
    id: "faq-book-and-pay",
    question: "How do I book and pay for a session?",
    answer:
      "Click 'Book Now' on any program, select your preferred currency and session timing in your timezone, review your booking details, and complete payment securely via Razorpay. International cards are supported subject to Razorpay international activation.",
  },
  {
    id: "faq-health-mobility",
    question: "Can I join if I have health or mobility concerns?",
    answer:
      "Yes, many adults aged 35–70 join with stiffness, low energy, or lifestyle challenges. Please share any mobility considerations or medical guidance in the booking notes so postures can be adapted safely. Yoga coaching complements—and never replaces—advice from your healthcare professional.",
  },
  {
    id: "faq-contact-before",
    question: "Can I contact you before enrolling?",
    answer:
      "Of course. You are welcome to write to the contact email listed in the footer or submit your question in the booking inquiry form before confirming your plan.",
  },
];
