import { PageIntro } from "@/components/ui";
import { LeadForm } from "@/components/lead-form";
import { leadDeliveryMode } from "@/lib/lead-delivery";
import { programInterests } from "@/lib/leads";
import { metadata as meta } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const metadata = meta(
  "Start Training",
  "Tell Campo MMA about your goals and take the first step toward training.",
  "/start",
);
export default async function Start({
  searchParams,
}: {
  searchParams: Promise<{ interest?: string }>;
}) {
  const { interest } = await searchParams;
  const initialInterest = programInterests.includes(
    interest as (typeof programInterests)[number],
  )
    ? interest
    : "";
  return (
    <>
      <PageIntro eyebrow="Your next move" title="Start your first round.">
        <p>
          Tell us a little about yourself. We’ll help you find a place to begin.
        </p>
      </PageIntro>
      <div className="wrap page-content detail-grid">
        <div className="content-panel">
          <LeadForm
            mode={leadDeliveryMode()}
            initialInterest={initialInterest}
          />
        </div>
        <aside className="form-aside">
          <p className="eyebrow">A simple first step</p>
          <h2>
            Less guessing.
            <br />
            More training.
          </h2>
          {[
            [
              "01",
              "Tell us your goals",
              "Choose a discipline or select “Not Sure.” Every starting point is welcome.",
            ],
            [
              "02",
              "Talk it through",
              "When inquiries open, the academy will respond using your preferred contact method.",
            ],
            [
              "03",
              "Plan your first visit",
              "Confirm the class, location, equipment, and membership details before attending.",
            ],
          ].map(([n, t, p]) => (
            <div className="form-step" key={n}>
              <span>{n}</span>
              <div>
                <h3>{t}</h3>
                <p>{p}</p>
              </div>
            </div>
          ))}
          <p className="fine-print" style={{ marginTop: 30 }}>
            Class times, trial arrangements, and pricing have not been
            announced. No payment is taken here.
          </p>
        </aside>
      </div>
    </>
  );
}
