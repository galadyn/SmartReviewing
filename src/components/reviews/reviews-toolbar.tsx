import Link from "next/link";

import type { PublicCategory } from "@/lib/reviews-public-queries";
import { buildReviewsListHref } from "@/lib/reviews-url";

type ReviewsToolbarProps = {
  categories: PublicCategory[];
  currentCategorySlug?: string;
  /** Current search query (for default value + filter links). */
  currentQuery?: string;
};

export function ReviewsToolbar({
  categories,
  currentCategorySlug,
  currentQuery,
}: ReviewsToolbarProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-6">
      <form action="/reviews" method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label htmlFor="reviews-search" className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Search
          </label>
          <div className="flex gap-2">
            <input
              id="reviews-search"
              name="q"
              type="search"
              placeholder="Search titles or content…"
              defaultValue={currentQuery ?? ""}
              maxLength={200}
              className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 dark:text-slate-100"
            />
            {currentCategorySlug ? (
              <input type="hidden" name="categorySlug" value={currentCategorySlug} />
            ) : null}
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              Search
            </button>
          </div>
        </div>
      </form>

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Category</p>
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildReviewsListHref({ q: currentQuery, page: 1 })}
            className={`rounded-full px-3 py-1 text-sm font-medium transition ${
              !currentCategorySlug
                ? "bg-[var(--accent-muted)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            All
          </Link>
          {categories.map((c) => {
            const active = currentCategorySlug === c.slug;
            return (
              <Link
                key={c.id}
                href={buildReviewsListHref({
                  categorySlug: c.slug,
                  q: currentQuery,
                  page: 1,
                })}
                className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                  active
                    ? "bg-[var(--accent-muted)] text-[var(--accent)] ring-1 ring-[var(--accent)]/30"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {c.name}
                <span className="ml-1 tabular-nums text-slate-400">({c.publishedReviewCount})</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
