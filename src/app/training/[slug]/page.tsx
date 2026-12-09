import { notFound } from "next/navigation";
import Link from "next/link";
import { PageIntro, Button, CTA, Breadcrumbs } from "@/components/ui";
import { SafeImage } from "@/components/safe-image";
import { SchedulePreview } from "@/components/schedule";
import { programs } from "@/data/site";
import { coaches } from "@/data/coaches";
import { metadata } from "@/lib/seo";
export function generateStaticParams() {
  return programs.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = programs.find((p) => p.slug === slug);
  return p
    ? metadata(p.name, p.summary, `/training/${slug}`)
    : { title: "Training not found" };
}
export default async function TrainingDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = programs.find((p) => p.slug === slug);
  if (!p) notFound();
  const relevant = coaches.filter((c) =>
    c.disciplines.includes(
      p.short === "MUAY THAI"
        ? "Muay Thai"
        : p.short === "KICKBOXING"
          ? "Kickboxing"
          : p.short,
    ),
  );
  return (
    <>
      <PageIntro eyebrow={p.eyebrow} title={p.name}>
        <p>{p.summary}</p>
      </PageIntro>
      <div className="wrap page-content">
        {p.image && (
          <div className="wide-image">
            <SafeImage
              src={p.image}
              alt="Ryder Campo competing in Thailand"
              fill
              priority
              sizes="(max-width:760px) 100vw, 1200px"
            />
          </div>
        )}
        <div className="detail-grid">
          <div className="prose">
            <h2>The practice.</h2>
            <p>{p.overview}</p>
            <h2>What you’ll learn.</h2>
            <ul className="skills-list">
              {p.skills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <h2>Who it’s for.</h2>
            <p>{p.audience}</p>
            <h2>Experience is a starting point.</h2>
            <p>
              Never trained? Begin with the fundamentals. Returning to the mat?
              Bring your experience and your questions. Competition is an option
              to discuss, not a requirement for belonging here.
            </p>
            <h2>Before your first session.</h2>
            {[
              [
                "What should I bring?",
                "Equipment requirements are still being finalized. Contact us before attending so we can confirm what you need for your chosen class.",
              ],
              [
                "Do I have to be in fighting shape?",
                "You don’t need to be a competitor to get started. Tell us about your goals and experience so we can discuss an appropriate starting point.",
              ],
              [
                "When can I train?",
                "The schedule currently shows clearly labeled sample sessions. Actual class times, location, and first-visit arrangements will be confirmed before attendance.",
              ],
              [
                "What does training cost?",
                "Membership options and prices have not been announced. Request founding member information through the Start Training form.",
              ],
            ].map(([q, a]) => (
              <details className="faq" key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <aside>
            <div className="content-panel">
              <p className="eyebrow">In your corner</p>
              <h2>Coaching.</h2>
              {relevant.map((c) => (
                <div key={c.id}>
                  <h3>{c.name}</h3>
                  <p>{c.role}</p>
                  <Link className="text-link" href={`/coaches#${c.id}`}>
                    Coach profile ↗
                  </Link>
                </div>
              ))}
              <p className="fine-print" style={{ marginTop: 25 }}>
                Class-specific coach assignments will be confirmed with the
                schedule.
              </p>
              <Button>Ask about training</Button>
            </div>
          </aside>
        </div>
        <section style={{ marginTop: 65 }}>
          <h2>On the schedule.</h2>
          <SchedulePreview discipline={slug} />
          <div style={{ marginTop: 25 }}>
            <Button href="/schedule" secondary>
              Full schedule
            </Button>
          </div>
        </section>
        <Breadcrumbs
          items={[
            { label: "Training", href: "/training" },
            { label: p.name, href: `/training/${p.slug}` },
          ]}
        />
      </div>
      <CTA />
    </>
  );
}
