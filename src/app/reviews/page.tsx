import type { Metadata } from "next";

import { listReviewsQuerySchema } from "@/lib/validations/review";
import { listPublishedReviews } from "@/lib/public-reviews";
import { ReviewCard } from "@/components/reviews/review-card";
import { ReviewsFiltersToolbar } from "@/components/reviews/reviews-filters";
import { ReviewsPagination } from "@/components/reviews/reviews-pagination";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Browse and search published reviews.",
  openGraph: {
    title: "Reviews | SmartReviewing",
    description: "Browse and search published reviews.",
  },
};

function toFlatRecord(
  sp: Record<string, string | string[] | undefined> | undefined,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp ?? {})) {
    if (v === undefined) continue;
    out[k] = Array.isArray(v) ? v[0] : v;
  }
  return out;
}

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = toFlatRecord(await searchParams);
  const parsed = listReviewsQuerySchema.safeParse(raw);
  const q = parsed.success
    ? parsed.data
    : { page: 1, pageSize: 20, categorySlug: undefined, q: undefined };

  const { total, rows, pageCount } = await listPublishedReviews({
    page: q.page,
    pageSize: q.pageSize,
    categorySlug: q.categorySlug,
    q: q.q,
  });

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Reviews
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            {total === 0
              ? "No published reviews match your filters."
              : `${total} published ${total === 1 ? "review" : "reviews"}`}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
        <ReviewsFiltersToolbar q={q.q} categorySlug={q.categorySlug} />
      </div>

      <ul className="mt-8 space-y-6">
        {rows.map((review) => (
          <li key={review.id}>
            <ReviewCard review={review} />
          </li>
        ))}
      </ul>

      <ReviewsPagination
        page={q.page}
        pageCount={pageCount}
        q={q.q}
        categorySlug={q.categorySlug}
      />
    </main>
  );
}
