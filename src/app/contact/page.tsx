import { MapPin } from "lucide-react";
import { PageIntro } from "@/components/ui";
import { LeadForm } from "@/components/lead-form";
import { business } from "@/config/business";
import { leadDeliveryMode } from "@/lib/lead-delivery";
import { metadata as meta } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const metadata = meta(
  "Contact",
  "Contact Campo MMA about training, coaching, memberships, and getting started.",
  "/contact",
);
export default function Contact() {
  return (
    <>
      <PageIntro eyebrow="Let’s talk training" title="Get in touch.">
        <p>
          A question about training? A goal you want to work toward? Start the
          conversation.
        </p>
      </PageIntro>
      <div className="wrap page-content two-column">
        <aside>
          <h2>Campo MMA.</h2>
          <p>
            Utah. Exact location and opening details will be announced when
            confirmed.
          </p>
          <div className="contact-details">
            <div>
              <h3>Call</h3>
              {business.phone ? (
                <a href={`tel:${business.phone}`}>{business.phone}</a>
              ) : (
                <p className="fine-print">Phone coming soon</p>
              )}
            </div>
            <div>
              <h3>Email</h3>
              {business.email ? (
                <a href={`mailto:${business.email}`}>{business.email}</a>
              ) : (
                <p className="fine-print">Email coming soon</p>
              )}
            </div>
            <div>
              <h3>Visit</h3>
              <p className="fine-print">
                {business.address
                  ? `${business.address}, ${business.city}, ${business.state} ${business.postalCode}`
                  : "Address to be confirmed"}
              </p>
            </div>
            <div>
              <h3>Hours</h3>
              <p className="fine-print">
                {business.hours || "Hours to be confirmed"}
              </p>
            </div>
          </div>
          <div className="map-placeholder">
            <MapPin size={26} aria-hidden />
            <h3 style={{ margin: "20px 0 10px" }}>Find us here. Soon.</h3>
            {business.mapsUrl ? (
              <a className="text-link" href={business.mapsUrl}>
                Open map ↗
              </a>
            ) : (
              <p>
                Directions will appear once the academy’s location is finalized.
              </p>
            )}
          </div>
        </aside>
        <div className="content-panel">
          <h2>Send an inquiry.</h2>
          <LeadForm mode={leadDeliveryMode()} />
        </div>
      </div>
    </>
  );
}
