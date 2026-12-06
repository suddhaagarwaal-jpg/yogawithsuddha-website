import type { MetadataRoute } from "next";

const ROUTES = [
  "",
  "/about",
  "/approach",
  "/wellness-coaching",
  "/emotional-wellbeing",
  "/personal-growth",
  "/training-workshops",
  "/india-yoga-classes",
  "/credentials",
  "/testimonials",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/refund-policy",
  "/wellness-disclaimer",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://yogawithsuddha.com";

  return ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
