import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import { SiteShell } from "@/components/SiteShell";
import { getPricingCatalog } from "@/lib/trial-booking-service";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yogawithsuddha.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Yoga with Suddha | Wellness Coaching, Yoga & Personal Growth by Sudha Agarwaal",
    template: "%s | Yoga with Suddha",
  },
  description:
    "Yoga with Suddha, founded by Sudha Agarwaal (15 years experience, JCI National Trainer of India), offers personalised holistic wellness coaching, mind-body support, personal growth workshops and India yoga classes.",
  keywords: [
    "Yoga with Suddha",
    "Sudha Agarwaal",
    "Holistic Wellness Coaching",
    "Personalised Yoga Coaching",
    "JCI National Trainer of India",
    "Corporate Wellness Workshops",
    "Online Yoga Classes",
    "Mindset and Lifestyle Coaching",
  ],
  authors: [{ name: "Sudha Agarwaal" }],
  creator: "Yoga with Suddha",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Yoga with Suddha",
    title: "Yoga with Suddha | A Healthier You. A More Balanced Life. A Stronger You.",
    description:
      "Personalised yoga, holistic wellness, lifestyle coaching, mindset development and professional learning with Sudha Agarwaal.",
    images: [
      {
        url: "/images/suddha-side-angle.jpg",
        width: 1200,
        height: 896,
        alt: "Sudha Agarwaal — Yoga with Suddha",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yoga with Suddha | Wellness Coaching & Personal Growth",
    description:
      "15 years of experience in yoga, wellness, mindset development and leadership training.",
    images: ["/images/suddha-side-angle.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pricingCatalog = await getPricingCatalog().catch(() => undefined);

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#FCF8F0] text-[#1F291E]">
        <SiteShell initialPricingCatalog={pricingCatalog}>{children}</SiteShell>
      </body>
    </html>
  );
}
