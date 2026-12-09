import { PageIntro } from "@/components/ui";
import { BlogIndex } from "@/components/blog";
import { metadata as meta } from "@/lib/seo";
import { getPublicArticles } from "@/lib/public-content";
export const dynamic = "force-dynamic";
export const metadata = meta(
  "Journal",
  "Training ideas, martial arts fundamentals, and future stories from Campo MMA.",
  "/blog",
);
export default async function Blog() {
  const { articles, hasLiveContent } = await getPublicArticles();
  return (
    <>
      <PageIntro eyebrow="The Campo journal" title="Learn beyond the mat.">
        <p>
          Training ideas. Different perspectives. More reasons to return to the
          work.
        </p>
      </PageIntro>
      <div className="wrap page-content">
        {!hasLiveContent && <div className="notice">
          <strong>Starter articles / Demo content</strong>
          <span>
            These introductory articles demonstrate the journal. They are not
            published academy news or attributed to either coach.
          </span>
        </div>}
        <BlogIndex articles={articles} />
      </div>
    </>
  );
}
