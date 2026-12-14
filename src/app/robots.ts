import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/en/cart", "/ne/cart", "/en/checkout", "/ne/checkout", "/en/orders/", "/ne/orders/"] },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
