import { PageIntro, Button } from "@/components/ui";
import { metadata as meta } from "@/lib/seo";
export const metadata = meta(
  "Accessibility",
  "Accessibility features and feedback for the Campo MMA website.",
  "/accessibility",
);
export default function Accessibility() {
  return (
    <>
      <PageIntro eyebrow="Access to the practice" title="Accessibility." />
      <div className="wrap page-content prose">
        <p>
          This website is designed to support keyboard navigation, visible focus
          indicators, labeled forms, readable contrast, and responsive layouts.
        </p>
        <h2>Using the website</h2>
        <p>
          Use the skip link to move directly to the main content. On smaller
          screens, the menu button opens the navigation, and Escape closes it.
          The mobile schedule offers individual day buttons rather than a
          compressed weekly table. Motion is reduced when your device requests
          it.
        </p>
        <h2>Tell us about a barrier</h2>
        <p>
          If a part of the site is difficult to use, tell us which page and what
          you were trying to do through the contact form when it becomes
          available. An alternative direct contact will be added when the
          academy’s business details are confirmed.
        </p>
        <Button href="/contact" secondary>
          Contact information
        </Button>
      </div>
    </>
  );
}
