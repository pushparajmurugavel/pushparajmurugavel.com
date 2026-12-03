import type { MetadataRoute } from "next";
import { getCatalog } from "../lib/catalog";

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const books = await getCatalog();
  return [...publicPages.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  })), ...books.filter((book) => book.status === "available").map((book) => ({
    url: `${siteUrl}/books/${book.slug}`,
    lastModified: new Date(),
  }))];
}
