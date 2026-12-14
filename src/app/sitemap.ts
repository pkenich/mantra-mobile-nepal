import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { allProducts, rooms } from "@/lib/catalogue";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    ...rooms.map((r) => `/rooms/${r.id}`),
    ...allProducts().map((p) => `/phones/${p.slug}`),
    "/find-my-phone",
    "/compare",
    "/gift",
    "/returns",
    "/warranty",
    "/paying-with-connectips",
    "/orders/track",
  ];
  return paths.map((path) => ({
    url: `${siteUrl}/en${path}`,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l === "en" ? "en-NP" : "ne-NP", `${siteUrl}/${l}${path}`])) },
    changeFrequency: path.startsWith("/phones") ? "daily" : "weekly",
    priority: path === "" ? 1 : path.startsWith("/phones") ? 0.8 : 0.5,
  }));
}
