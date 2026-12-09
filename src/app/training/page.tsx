import { PageIntro, ProgramCard, Button, Breadcrumbs } from "@/components/ui";
import { programs } from "@/data/site";
import { metadata as meta } from "@/lib/seo";
export const metadata = meta(
  "Training",
  "Explore MMA, Brazilian Jiu-Jitsu, Muay Thai, and kickboxing training at Campo MMA.",
  "/training",
);
export default function Training() {
  return (
    <>
      <PageIntro eyebrow="The disciplines" title="Find your training.">
        <p>
          Striking. Grappling. A complete game. Start with one discipline or
          explore how they work together.
        </p>
      </PageIntro>
      <div className="wrap page-content">
        <div className="program-grid">
          {programs.map((p, i) => (
            <ProgramCard key={p.slug} program={p} index={i} />
          ))}
        </div>
        <section className="training-banner">
          <div>
            <p className="eyebrow">No experience required</p>
            <h2>Start where you are.</h2>
          </div>
          <div>
            <p>
              You don’t need to know which discipline fits you yet. Tell us what
              you’re interested in, and we can talk through a starting point.
            </p>
            <Button />
          </div>
        </section>
        <Breadcrumbs items={[{ label: "Training", href: "/training" }]} />
      </div>
    </>
  );
}
