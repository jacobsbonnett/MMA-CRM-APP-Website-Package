import { PageIntro } from "@/components/ui";
import { metadata as meta } from "@/lib/seo";
export const metadata = meta(
  "Website Terms",
  "Information about the Campo MMA website and its pre-launch content.",
  "/legal/terms",
);
export default function Terms() {
  return (
    <>
      <PageIntro eyebrow="Website information" title="Website terms." />
      <div className="wrap page-content prose">
        <p className="legal-note">
          Pre-launch information. Final business terms require approval before
          launch.
        </p>
        <h2>Information on this website</h2>
        <p>
          Campo MMA’s website introduces the academy and its planned programs.
          Clearly marked sample schedules are illustrative and must not be used
          to plan attendance. Membership pricing, class times, and location
          details are not confirmed unless expressly stated.
        </p>
        <h2>Inquiries are not bookings</h2>
        <p>
          Submitting an inquiry does not reserve a class, create a membership,
          or take a payment. The academy will confirm available options directly
          when contact services open.
        </p>
        <h2>Membership and training</h2>
        <p>
          Membership agreements, participation policies, and any required
          waivers will be provided separately when finalized. They are not
          established by this website preview.
        </p>
      </div>
    </>
  );
}
