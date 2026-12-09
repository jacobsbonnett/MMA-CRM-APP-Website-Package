import type { MetadataRoute } from "next";
import { siteOrigin } from "@/config/business";
import { programs } from "@/data/programs";
import { publishedArticles } from "@/data/articles";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteOrigin) return [];
  const paths = [
    "",
    "/training",
    ...programs.map((p) => `/training/${p.slug}`),
    "/coaches",
    "/memberships",
    "/schedule",
    "/about",
    "/blog",
    "/contact",
    "/start",
    "/legal/privacy",
    "/legal/terms",
    "/accessibility",
  ];
  return [
    ...paths.map((p) => ({ url: `${siteOrigin}${p}` })),
    ...publishedArticles.map((a) => ({
      url: `${siteOrigin}/blog/${a.slug}`,
      lastModified: a.updatedAt || a.publishedAt!,
    })),
  ];
}
