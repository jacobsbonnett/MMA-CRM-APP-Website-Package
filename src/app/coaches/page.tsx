import { PageIntro, CoachCard, CTA, JsonLd } from "@/components/ui";
import { getPublicCoaches } from "@/lib/public-content";
import { siteOrigin } from "@/config/business";
import { metadata as meta } from "@/lib/seo";
export const metadata = meta(
  "Coaches",
  "Meet Ryder Campo and Alex Johnson, the current coaching team at Campo MMA.",
  "/coaches",
);
export default async function Coaches() {
  const coaches = await getPublicCoaches();
  return (
    <>
      <PageIntro eyebrow="In your corner" title="Coaches.">
        <p>
          Ryder Campo and Alex Johnson. A team built around the work—and the
          people doing it.
        </p>
      </PageIntro>
      <div className="wrap page-content coach-grid">
        {coaches.map((c) => (
          <CoachCard key={c.id} coach={c} />
        ))}
      </div>
      <CTA />
      {coaches.map((c) => (
        <JsonLd
          key={c.id}
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name: c.name,
            jobTitle: c.role,
            ...(c.bio ? { description: c.bio } : {}),
            ...(siteOrigin
              ? {
                  url: `${siteOrigin}/coaches#${c.id}`,
                  ...(c.photo ? { image: `${siteOrigin}${c.photo}` } : {}),
                }
              : {}),
          }}
        />
      ))}
    </>
  );
}
