"use client";

import type { ReviewStatus } from "@prisma/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";

import { ReviewEditor } from "@/components/admin/review-editor";
import { slugifyTitle } from "@/lib/slugify";
import { cn } from "@/lib/utils";

export type CategoryOption = {
  id: string;
  name: string;
  slug: string;
};

export type ReviewFormInitial = {
  id: string;
  title: string;
  slug: string;
  rating: number;
  body: string;
  status: ReviewStatus;
  categoryId: string;
  images: unknown;
};

type Props = {
  categories: CategoryOption[];
  review?: ReviewFormInitial;
};

type GalleryItem = { url: string; alt?: string };

function parseGallery(raw: unknown): GalleryItem[] {
  if (!raw || !Array.isArray(raw)) return [];
  const out: GalleryItem[] = [];
  for (const item of raw) {
    if (typeof item === "string") {
      out.push({ url: item });
    } else if (item && typeof item === "object" && "url" in item && typeof (item as { url: unknown }).url === "string") {
      const u = (item as { url: string; alt?: string }).url;
      const alt = typeof (item as { alt?: unknown }).alt === "string" ? (item as { alt: string }).alt : undefined;
      out.push({ url: u, alt });
    }
  }
  return out;
}

export function ReviewForm({ categories, review }: Props) {
  const router = useRouter();
  const isEdit = Boolean(review);

  const [title, setTitle] = useState(review?.title ?? "");
  const [slug, setSlug] = useState(review?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [rating, setRating] = useState(review?.rating ?? 5);
  const [status, setStatus] = useState<ReviewStatus>(review?.status ?? "DRAFT");
  const [categoryId, setCategoryId] = useState(review?.categoryId ?? categories[0]?.id ?? "");
  const [body, setBody] = useState(() => review?.body ?? "<p></p>");
  const [gallery, setGallery] = useState<GalleryItem[]>(() => parseGallery(review?.images));

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const editorKey = review?.id ?? "new";

  const slugPreview = useMemo(() => slugifyTitle(title), [title]);

  const handleTitleBlur = () => {
    if (!slugTouched && title.trim()) {
      setSlug(slugPreview);
    }
  };

  async function uploadGalleryFile(file: File) {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: form,
      credentials: "include",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(typeof err?.error === "string" ? err.error : "Upload failed");
    }
    const json = (await res.json()) as { data?: { url?: string } };
    const url = json.data?.url;
    if (!url) throw new Error("Invalid upload response");
    return url;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const finalSlug = slug.trim() || slugPreview;
    const imagesPayload = gallery.length ? gallery : null;

    try {
      if (isEdit && review) {
        const res = await fetch(`/api/admin/reviews/${review.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            title: title.trim(),
            slug: finalSlug,
            rating,
            body,
            status,
            categoryId,
            images: imagesPayload,
          }),
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(typeof err?.error === "string" ? err.error : "Save failed");
        }
        router.push("/admin");
        router.refresh();
        return;
      }

      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          slug: finalSlug,
          rating,
          body,
          status,
          categoryId,
          images: imagesPayload,
        }),
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err?.error === "string" ? err.error : "Create failed");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!review) return;
    if (!window.confirm("Delete this review permanently?")) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/reviews/${review.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(typeof err?.error === "string" ? err.error : "Delete failed");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  }

  async function addGalleryImage(file: File) {
    try {
      const url = await uploadGalleryFile(file);
      setGallery((g) => [...g, { url, alt: file.name }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
  }

  if (!categories.length) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
        <p className="font-medium">No categories yet.</p>
        <p className="mt-1 text-sm">Add at least one category in the database (run <code className="rounded bg-amber-100 px-1 dark:bg-amber-900">npm run db:seed</code>) or run Prisma Studio.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{isEdit ? "Edit review" : "New review"}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Drafts stay private; published reviews appear on the public API.</p>
        </div>
        <Link
          href="/admin"
          className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
        >
          Back to dashboard
        </Link>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 sm:col-span-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Title</span>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm font-medium outline-none ring-[var(--accent)] focus:ring-2"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">URL slug</span>
          <input
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
            title="Lowercase letters, numbers, and hyphens only"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm outline-none ring-[var(--accent)] focus:ring-2"
          />
          {!slugTouched && title.trim() ? (
            <span className="text-xs text-slate-500">Suggested: {slugPreview}</span>
          ) : null}
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Rating</span>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm outline-none ring-[var(--accent)] focus:ring-2"
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n} — {n === 1 ? "star" : "stars"}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm outline-none ring-[var(--accent)] focus:ring-2"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ReviewStatus)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm outline-none ring-[var(--accent)] focus:ring-2"
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </label>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Review body</span>
        <ReviewEditor
          key={editorKey}
          initialHtml={review?.body ?? "<p></p>"}
          onChange={setBody}
          disabled={saving}
        />
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Image gallery</span>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              disabled={saving}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void addGalleryImage(f);
              }}
            />
            Upload image
          </label>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Optional extra images shown alongside the review (stored as structured data). You can also embed images inline in the editor above.
        </p>
        {gallery.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {gallery.map((img, idx) => (
              <li key={`${img.url}-${idx}`} className="flex gap-3 rounded-lg border border-[var(--border)] bg-[var(--card)] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt="" className="h-16 w-20 rounded object-cover" />
                <div className="min-w-0 flex-1 space-y-1">
                  <input
                    value={img.alt ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setGallery((g) => g.map((it, i) => (i === idx ? { ...it, alt: v || undefined } : it)));
                    }}
                    placeholder="Alt text (optional)"
                    className="w-full rounded border border-[var(--border)] bg-[var(--background)] px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                    onClick={() => setGallery((g) => g.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">No gallery images yet.</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className={cn(
            "rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90",
            saving && "cursor-not-allowed opacity-40",
          )}
        >
          {saving ? "Saving…" : isEdit ? "Save changes" : "Create review"}
        </button>
        {isEdit && review ? (
          <button
            type="button"
            disabled={deleting}
            onClick={onDelete}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Deleting…" : "Delete"}
          </button>
        ) : null}
      </div>
    </form>
  );
}
