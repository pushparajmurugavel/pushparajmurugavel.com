import type { MetadataRoute } from "next";

const siteUrl = "https://www.pushparajmurugavel.com";
const publicPages = [
  "",
  "/about",
  "/books",
  "/writing",
  "/travel",
  "/media",
  "/contact",
  "/track-order",
  "/privacy-policy",
  "/terms",
  "/shipping-policy",
  "/refund-policy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPages.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  }));
}
