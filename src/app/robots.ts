import type { MetadataRoute } from "next";
import { siteOrigin } from "@/data/site";
export default function robots(): MetadataRoute.Robots {
  return siteOrigin
    ? {
        rules: {
          userAgent: "*",
          allow: "/",
          disallow: ["/member", "/login", "/api/"],
        },
        sitemap: `${siteOrigin}/sitemap.xml`,
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
