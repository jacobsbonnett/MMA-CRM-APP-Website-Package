"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Copy, Share2, Check } from "lucide-react";
import { type Article, categories, visibleArticles } from "@/data/articles";
import { SafeImage } from "@/components/safe-image";
export function ArticleArt({
  article,
  index = 0,
}: {
  article: Article;
  index?: number;
}) {
  return (
    <div className={`article-art alt-${index % 3}`}>
      {article.heroImage ? (
        <SafeImage
          src={article.heroImage}
          alt={article.heroImageAlt || ""}
          fill
          sizes="(max-width:760px) 100vw, 33vw"
        />
      ) : (
        <span aria-hidden>
          {article.artLabel.split(" / ").map((s, i) => (
            <span
              key={s}
              style={{
                display: "block",
                fontSize: "inherit",
                transform: "none",
              }}
            >
              {i > 0 && <br />}
              {s}
            </span>
          ))}
        </span>
      )}
    </div>
  );
}
export function ArticleCard({
  article,
  index = 0,
}: {
  article: Article;
  index?: number;
}) {
  return (
    <Link href={`/blog/${article.slug}`} className="article-card">
      <ArticleArt article={article} index={index} />
      <p className="eyebrow">
        {article.category} {article.status === "demo" ? " / Demo article" : ""}
      </p>
      <h3>{article.title}</h3>
      <p>{article.excerpt}</p>
      <div className="article-meta">
        <span>
          {article.publishedAt
            ? new Date(article.publishedAt + "T12:00:00Z").toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  timeZone: "UTC",
                },
              )
            : "Starter content"}
        </span>
        <span>·</span>
        <span>{article.readingMinutes} min read</span>
        <ArrowUpRight size={15} aria-hidden />
      </div>
    </Link>
  );
}
export function BlogIndex({
  articles = visibleArticles,
}: {
  articles?: Article[];
}) {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const matching = articles.filter(
    (a) =>
      (category === "All" || a.category === category) &&
      `${a.title} ${a.excerpt} ${a.tags.join(" ")}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const featured = !search && category === "All" ? matching[0] : null;
  return (
    <>
      <div className="blog-tools">
        <div className="category-tabs" aria-label="Article categories">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="blog-search">
          <label htmlFor="article-search">Search the journal</label>
          <input
            className="search-input"
            id="article-search"
            type="search"
            placeholder="Search articles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <p className="fine-print" role="status">
        {matching.length} {matching.length === 1 ? "article" : "articles"} found
      </p>
      {featured && (
        <Link className="featured-article" href={`/blog/${featured.slug}`}>
          <ArticleArt article={featured} />
          <div>
            <p className="eyebrow">
              Featured /{" "}
              {featured.status === "demo" ? "Demo article" : featured.category}
            </p>
            <h2>{featured.title}</h2>
            <p>{featured.excerpt}</p>
            <span className="text-link">
              Read article <ArrowUpRight size={17} />
            </span>
          </div>
        </Link>
      )}
      {matching.length ? (
        <div className="article-grid">
          {matching
            .filter((a) => a !== featured)
            .map((a, i) => (
              <ArticleCard article={a} key={a.slug} index={i + 1} />
            ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>No articles match.</h3>
          <p>Try a different topic or search term.</p>
          <button
            className="filter-reset"
            style={{ marginTop: 20 }}
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
export function ShareArticle({ title }: { title: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("Link copied.");
    } catch {
      setStatus("Copy the address from your browser to share this article.");
    }
  }
  async function share() {
    if (!navigator.share) {
      await copy();
      return;
    }
    try {
      await navigator.share({ title, url: window.location.href });
      setStatus("Share options opened.");
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        setStatus("Sharing is unavailable. Use Copy link instead.");
    }
  }
  return (
    <>
      <div className="share-actions">
        <button onClick={share}>
          <Share2 size={16} /> Share
        </button>
        <button onClick={copy}>
          {status === "Link copied." ? <Check size={16} /> : <Copy size={16} />}{" "}
          Copy link
        </button>
      </div>
      <p role="status" className="fine-print">
        {status}
      </p>
    </>
  );
}
