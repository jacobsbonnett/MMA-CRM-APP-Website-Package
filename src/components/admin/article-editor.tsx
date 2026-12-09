"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import NextImage from "next/image";
import { Check, ImagePlus, RotateCcw, Upload } from "lucide-react";
import { createBlogPost, type AdminActionState } from "@/app/admin/actions";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160);
}

export function ArticleEditor() {
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    createBlogPost,
    { error: "" },
  );
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [preview, setPreview] = useState("");
  const [imageMeta, setImageMeta] = useState("");
  const [imageError, setImageError] = useState("");
  const imageInput = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  async function chooseImage(file?: File) {
    setImageError("");
    setImageMeta("");
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setImageError("Choose a JPG, PNG, or WebP image.");
      if (imageInput.current) imageInput.current.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError("That image is larger than 5 MB.");
      if (imageInput.current) imageInput.current.value = "";
      return;
    }
    const url = URL.createObjectURL(file);
    const dimensions = await new Promise<{ width: number; height: number }>(
      (resolve, reject) => {
        const image = new Image();
        image.onload = () =>
          resolve({ width: image.naturalWidth, height: image.naturalHeight });
        image.onerror = reject;
        image.src = url;
      },
    ).catch(() => null);
    if (!dimensions) {
      URL.revokeObjectURL(url);
      setImageError("That image could not be read. Try another file.");
      if (imageInput.current) imageInput.current.value = "";
      return;
    }
    const ratio = dimensions.width / dimensions.height;
    if (
      dimensions.width < 1200 ||
      dimensions.height < 627 ||
      ratio < 1.7 ||
      ratio > 2.1
    ) {
      URL.revokeObjectURL(url);
      setImageError(
        "Use a landscape image at least 1200 × 627 px with a wide article-cover crop.",
      );
      if (imageInput.current) imageInput.current.value = "";
      return;
    }
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current);
      return url;
    });
    setImageMeta(
      `${dimensions.width} × ${dimensions.height} px · ${(file.size / 1024 / 1024).toFixed(1)} MB`,
    );
  }

  function clearImage() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
    setImageMeta("");
    setImageError("");
    if (imageInput.current) imageInput.current.value = "";
  }

  return (
    <form action={action} className="article-editor" aria-busy={pending}>
      <header className="article-editor-header">
        <div>
          <p>Campo journal</p>
          <h1>Write an article</h1>
          <span>
            Build the story, check the cover, then save it as a draft or publish
            it.
          </span>
        </div>
        <div className="article-editor-actions">
          <select
            name="status"
            defaultValue="draft"
            aria-label="Article status"
          >
            <option value="draft">Save as draft</option>
            <option value="published">Publish now</option>
          </select>
          <button
            className="admin-button primary"
            disabled={pending}
            type="submit"
          >
            {pending ? "Saving…" : "Save article"}
          </button>
        </div>
      </header>

      <div className="article-editor-grid">
        <main className="article-canvas">
          <section className="article-cover-field">
            <input
              ref={imageInput}
              id="article-cover"
              name="heroImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              onChange={(event) => void chooseImage(event.target.files?.[0])}
            />
            {preview ? (
              <div className="article-cover-preview">
                <NextImage
                  src={preview}
                  alt="Selected article cover preview"
                  fill
                  sizes="(max-width: 1100px) 100vw, 900px"
                  unoptimized
                />
                <div>
                  <span>
                    <Check size={16} /> Cover image ready
                  </span>
                  <small>{imageMeta}</small>
                  <button
                    type="button"
                    onClick={() => imageInput.current?.click()}
                  >
                    <RotateCcw size={15} /> Replace image
                  </button>
                  <button type="button" onClick={clearImage}>
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label htmlFor="article-cover" className="article-cover-empty">
                <span>
                  <ImagePlus size={34} />
                </span>
                <strong>Add a cover image</strong>
                <p>
                  A strong landscape image helps the article stand out
                  throughout the Campo journal.
                </p>
                <b>
                  <Upload size={16} /> Upload from computer
                </b>
              </label>
            )}
            <div
              className="article-image-requirements"
              aria-label="Cover image requirements"
            >
              <strong>Cover requirements</strong>
              <span>1200 × 627 px minimum</span>
              <span>1.91:1 landscape recommended</span>
              <span>JPG, PNG, or WebP</span>
              <span>5 MB maximum</span>
            </div>
            {imageError && (
              <p className="admin-form-message error" role="alert">
                {imageError}
              </p>
            )}
          </section>

          <label className="article-title-field">
            <span className="sr-only">Article title</span>
            <textarea
              name="title"
              rows={2}
              maxLength={220}
              required
              placeholder="Article title"
              value={title}
              onChange={(event) => {
                const next = event.target.value;
                setTitle(next);
                if (!slugEdited) setSlug(slugify(next));
              }}
            />
          </label>
          <label className="article-excerpt-field">
            <span>Introduction</span>
            <textarea
              name="excerpt"
              rows={3}
              maxLength={500}
              required
              placeholder="Give readers a clear reason to keep reading."
            />
          </label>
          <label className="article-body-field">
            <span>Article</span>
            <textarea
              name="body"
              rows={18}
              maxLength={30000}
              required
              placeholder="Write the article here. Use a blank line between paragraphs."
            />
            <small>
              Tip: short paragraphs and clear section headings are easier to
              read on phones.
            </small>
          </label>
        </main>

        <aside className="article-settings">
          <div>
            <p>Article details</p>
            <label>
              Category
              <select name="category" defaultValue="Training">
                {[
                  "Training",
                  "MMA",
                  "BJJ",
                  "Muay Thai",
                  "Fight Team",
                  "Events",
                  "Mindset",
                  "News",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Tags
              <input name="tags" placeholder="MMA, beginner, mindset" />
              <small>Separate tags with commas.</small>
            </label>
            <label>
              URL
              <div className="article-slug-field">
                <span>/blog/</span>
                <input
                  name="slug"
                  required
                  value={slug}
                  onChange={(event) => {
                    setSlugEdited(true);
                    setSlug(slugify(event.target.value));
                  }}
                />
              </div>
            </label>
            <label>
              Image description
              <input
                name="heroImageAlt"
                required
                maxLength={240}
                placeholder="Describe the image for readers who cannot see it"
              />
              <small>
                Keep it factual and concise. Do not start with “Image of.”
              </small>
            </label>
          </div>
          <div className="article-editor-note">
            <strong>Before publishing</strong>
            <p>
              Confirm names, claims, dates, and class details. A draft stays
              private in the admin area.
            </p>
          </div>
        </aside>
      </div>
      {state.error && (
        <p
          className="admin-form-message error article-save-message"
          role="alert"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          className="admin-form-message success article-save-message"
          role="status"
        >
          {state.success}
        </p>
      )}
    </form>
  );
}
