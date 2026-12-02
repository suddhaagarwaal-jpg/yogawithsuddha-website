import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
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
      "Yoga with Suddha | Personalised Online Yoga & Holistic Wellness Coaching",
    template: "%s | Yoga with Suddha",
  },
  description:
    "Online yoga classes, breathing practices, meditation and personalised wellness coaching with Suddha Agarwaal (10+ years experience) for clients in the USA, UK, Australia and worldwide.",
  keywords: [
    "Online Yoga Classes",
    "Personalised Yoga Coaching",
    "Online Yoga Coach",
    "Yoga for Healthy Living",
    "Yoga and Meditation Classes",
    "Holistic Wellness Coaching",
    "Online Yoga Classes for Beginners",
    "Yoga with Suddha",
    "Suddha Agarwaal",
  ],
  authors: [{ name: "Suddha Agarwaal" }],
  creator: "Yoga with Suddha",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Yoga with Suddha",
    title:
      "Yoga with Suddha | Transform Your Health. Reconnect With Yourself.",
    description:
      "Experience mindful movement, guided breathwork, meditation and personalised online yoga coaching with Suddha Agarwaal.",
    images: [
      {
        url: "/images/suddha-meditation-glow.jpg",
        width: 1024,
        height: 1024,
        alt: "Yoga with Suddha — Suddha Agarwaal seated in meditation",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yoga with Suddha | Online Yoga & Wellness Coaching",
    description:
      "Personalised online yoga classes and holistic wellness coaching for the USA, UK, Australia and beyond.",
    images: ["/images/suddha-meditation-glow.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#FCF8F0] text-[#1F291E]">
        {children}
      </body>
    </html>
  );
}
