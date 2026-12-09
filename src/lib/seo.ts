import type { Metadata } from "next";
import { business, siteOrigin } from "@/config/business";
export function metadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: siteOrigin ? { canonical: `${siteOrigin}${path}` } : undefined,
    openGraph: {
      title: `${title} | Campo MMA`,
      description,
      type: "website",
      ...(siteOrigin
        ? {
            url: `${siteOrigin}${path}`,
            images: [
              {
                url: `${siteOrigin}/images/ryder/striking.jpg`,
                alt: "Ryder Campo competing in Thailand",
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Campo MMA`,
      description,
      ...(siteOrigin
        ? { images: [`${siteOrigin}/images/ryder/striking.jpg`] }
        : {}),
    },
  };
}
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type":
    business.address && business.city
      ? "SportsActivityLocation"
      : "Organization",
  name: business.name,
  description: business.description,
  ...(siteOrigin ? { url: siteOrigin } : {}),
  ...(business.phone ? { telephone: business.phone } : {}),
  ...(business.email ? { email: business.email } : {}),
  ...(business.address && business.city
    ? {
        address: {
          "@type": "PostalAddress",
          streetAddress: business.address,
          addressLocality: business.city,
          addressRegion: business.state,
          postalCode: business.postalCode,
          addressCountry: "US",
        },
      }
    : {}),
  ...([business.instagram, business.facebook, business.youtube].some(Boolean)
    ? {
        sameAs: [
          business.instagram,
          business.facebook,
          business.youtube,
        ].filter(Boolean),
      }
    : {}),
};
