import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/dashboard", "/login", "/register", "/cart", "/checkout", "/order-success", "/api/"],
    },
    sitemap: "https://www.pushparajmurugavel.com/sitemap.xml",
  };
}
