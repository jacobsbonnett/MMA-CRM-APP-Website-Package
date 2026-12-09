import { notFound } from "next/navigation";
import { visibleArticles } from "@/data/articles";
import { PageIntro, CTA, JsonLd, Breadcrumbs } from "@/components/ui";
import { ArticleCard, ShareArticle, ArticleArt } from "@/components/blog";
import { siteOrigin } from "@/config/business";
import { metadata } from "@/lib/seo";
import { getPublicArticle, getPublicArticles } from "@/lib/public-content";
export const dynamicParams = true;
export function generateStaticParams() {
  return visibleArticles.map((a) => ({ slug: a.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = await getPublicArticle(slug);
  if (!a) return { title: "Article not found" };
  const base = metadata(a.seoTitle, a.seoDescription, `/blog/${slug}`);
  return {
    ...base,
    ...(a.status === "demo" ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: a.publishedAt || undefined,
      modifiedTime: a.updatedAt || undefined,
      images: siteOrigin && a.ogImage ? [`${siteOrigin}${a.ogImage}`] : [],
    },
    twitter: {
      ...base.twitter,
      images: siteOrigin && a.ogImage ? [`${siteOrigin}${a.ogImage}`] : [],
    },
  };
}
export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [a, journal] = await Promise.all([getPublicArticle(slug), getPublicArticles()]);
  if (!a) notFound();
  return (
    <>
      <article>
        <PageIntro
          eyebrow={a.category + (a.status === "demo" ? " / Demo article" : "")}
          title={a.title}
        >
          <p>{a.excerpt}</p>
          <p className="fine-print">
            {a.author} · {a.readingMinutes} min read
            {a.publishedAt
              ? ` · ${a.publishedAt}`
              : " · Unpublished starter content"}
            {a.updatedAt ? ` · Updated ${a.updatedAt}` : ""}
          </p>
        </PageIntro>
        <div className="wrap page-content">
          {a.status === "demo" && (
            <div className="notice">
              <strong>Demo article — for editorial review.</strong>
              <span>
                This is general starter content, not a statement of confirmed
                Campo MMA class procedures or a coach’s published writing.
              </span>
            </div>
          )}
          <div className="article-layout">
            <div className="prose">
              <ArticleArt article={a} />
              {a.content.map((s) => (
                <section key={s.id} id={s.id}>
                  <h2>{s.heading}</h2>
                  <p>{s.body}</p>
                </section>
              ))}
              <p className="fine-print">{a.tags.join(" / ")}</p>
              <ShareArticle title={a.title} />
            </div>
            <aside className="article-toc">
              <h2>In this article</h2>
              {a.content.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {s.heading}
                </a>
              ))}
            </aside>
          </div>
          <div className="related-articles">
            <h2>Keep exploring.</h2>
            <div className="article-grid">
              {journal.articles
                .filter((other) => other.slug !== slug)
                .slice(0, 3)
                .map((other, i) => (
                  <ArticleCard key={other.slug} article={other} index={i + 1} />
                ))}
            </div>
          </div>
          <Breadcrumbs
            items={[
              { label: "Journal", href: "/blog" },
              { label: a.title, href: `/blog/${slug}` },
            ]}
          />
        </div>
        {a.status === "published" && a.publishedAt && (
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "Article",
              headline: a.title,
              description: a.excerpt,
              author: { "@type": "Person", name: a.author },
              datePublished: a.publishedAt,
              ...(a.updatedAt ? { dateModified: a.updatedAt } : {}),
              ...(siteOrigin
                ? { mainEntityOfPage: `${siteOrigin}/blog/${slug}` }
                : {}),
            }}
          />
        )}
      </article>
      <CTA />
    </>
  );
}
