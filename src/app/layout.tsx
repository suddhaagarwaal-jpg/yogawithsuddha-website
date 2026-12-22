import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { SiteShell } from "@/components/SiteShell";
import { getPricingCatalog } from "@/lib/trial-booking-service";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://yogawithsuddha.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "Yoga with Suddha | Live Online Yoga & Wellness Coaching by Suddha Agarwaal",
    template: "%s | Yoga with Suddha",
  },
  description:
    "Live online yoga and personalised wellness coaching with Suddha Agarwaal for students in India, the USA, UK, Australia and UAE. Start with a trial session.",
  keywords: [
    "Yoga with Suddha",
    "Suddha Agarwaal",
    "Holistic Wellness Coaching",
    "Personalised Yoga Coaching",
    "JCI National Trainer of India",
    "Corporate Wellness Workshops",
    "Online Yoga Classes",
    "Mindset and Lifestyle Coaching",
  ],
  authors: [{ name: "Suddha Agarwaal" }],
  creator: "Yoga with Suddha",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Yoga with Suddha",
    title: "Yoga with Suddha | A Healthier You. A More Balanced Life. A Stronger You.",
    description:
      "Personalised yoga, holistic wellness, lifestyle coaching, mindset development and professional learning with Suddha Agarwaal.",
    images: [
      {
        url: "/images/og-suddha-standing-white.jpg",
        width: 1200,
        height: 630,
        alt: "Suddha Agarwaal — Yoga with Suddha",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yoga with Suddha | Wellness Coaching & Personal Growth",
    description:
      "15 years of coaching and training experience in wellness, mindset development and leadership training.",
    images: ["/images/og-suddha-standing-white.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      {
        url: "/favicon.ico?v=20261213",
        sizes: "16x16 32x32 48x48",
        type: "image/x-icon",
      },
      {
        url: "/icons/favicon-16x16.png?v=20261213",
        sizes: "16x16",
        type: "image/png",
      },
      {
        url: "/icons/favicon-32x32.png?v=20261213",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/icons/favicon-48x48.png?v=20261213",
        sizes: "48x48",
        type: "image/png",
      },
      {
        url: "/icons/icon-512x512.png?v=20261213",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    shortcut: [
      {
        url: "/favicon.ico?v=20261213",
        type: "image/x-icon",
      },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png?v=20261213",
        sizes: "180x180",
        type: "image/png",
      },
    ],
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
      className={`${cormorant.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#F8F6F0] text-[#1D2722]">
        <SiteShell initialPricingCatalog={pricingCatalog}>{children}</SiteShell>
      </body>
    </html>
  );
}
