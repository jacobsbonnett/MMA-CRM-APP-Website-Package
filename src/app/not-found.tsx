import { PageIntro, Button } from "@/components/ui";
export default function NotFound() {
  return (
    <>
      <PageIntro eyebrow="404 / Out of bounds" title="Back to your corner.">
        <p>That page isn’t here. Let’s get you back to training.</p>
      </PageIntro>
      <div className="wrap page-content button-row">
        <Button href="/">Back to home</Button>
        <Button href="/training" secondary>
          Explore training
        </Button>
      </div>
    </>
  );
}
