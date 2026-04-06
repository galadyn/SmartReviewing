import Link from "next/link";

import type { ReviewWithRelations } from "@/lib/review-serialize";
import { plainTextExcerpt } from "@/lib/excerpt-from-html";

import { StarRating } from "./star-rating";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

type Props = {
  review: ReviewWithRelations;
};

export function ReviewCard({ review }: Props) {
  const excerpt = plainTextExcerpt(review.body, 180);
  const dateIso = review.publishedAt?.toISOString() ?? review.createdAt.toISOString();

  return (
    <article className="group flex flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm transition hover:border-[var(--accent)]/40">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {review.category.name}
          </p>
          <h2 className="text-lg font-semibold leading-snug text-slate-900 dark:text-slate-50">
            <Link
              href={`/reviews/${review.slug}`}
              className="transition group-hover:text-[var(--accent)]"
            >
              {review.title}
            </Link>
          </h2>
        </div>
        <StarRating rating={review.rating} className="shrink-0" />
      </div>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        {excerpt}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-500">
        <span>{review.author.name ?? "Author"}</span>
        <span aria-hidden>·</span>
        <time dateTime={dateIso}>{formatDate(dateIso)}</time>
      </div>
    </article>
  );
}
