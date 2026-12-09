import { PageIntro } from "@/components/ui";
import { metadata as meta } from "@/lib/seo";
export const metadata = meta(
  "Privacy",
  "Privacy information for the Campo MMA website foundation.",
  "/legal/privacy",
);
export default function Privacy() {
  return (
    <>
      <PageIntro eyebrow="Website information" title="Privacy notice." />
      <div className="wrap page-content prose">
        <p className="legal-note">
          Pre-launch notice. Business contact, retention, and
          jurisdiction-specific details must be completed before public launch.
        </p>
        <h2>Training inquiries</h2>
        <p>
          When online inquiries are enabled, the form collects the information
          you submit: your name, email, optional phone number, training
          interests, experience, preferred contact method, and message. These
          details are used to respond to your inquiry. The form does not
          subscribe you to marketing.
        </p>
        <h2>Member access</h2>
        <p>
          When member access is enabled, authentication uses cookies to maintain
          a secure sign-in session. Member information is protected by account
          access controls.
        </p>
        <h2>Service providers</h2>
        <p>
          The platform is prepared to use Supabase for authentication and
          inquiry storage, and a hosting provider to serve the website. The
          final provider configuration and privacy details will be confirmed
          before launch.
        </p>
        <h2>Your information</h2>
        <p>
          Do not submit sensitive health or financial information through the
          inquiry form. A business contact for privacy requests and an approved
          retention period have not yet been supplied. Those details must be
          added before online inquiries open to the public.
        </p>
        <h2>Analytics</h2>
        <p>
          This initial website does not include advertising pixels or
          third-party analytics scripts.
        </p>
      </div>
    </>
  );
}
