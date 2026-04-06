import Link from "next/link";

import { cn } from "@/lib/utils";
import { buildReviewsListHref } from "@/lib/reviews-url";

type Props = {
  page: number;
  pageCount: number;
  q?: string;
  categorySlug?: string;
};

export function ReviewsPagination({ page, pageCount, q, categorySlug }: Props) {
  if (pageCount <= 1) return null;

  const prev = page > 1 ? buildReviewsListHref({ page: page - 1, q, categorySlug }) : null;
  const next = page < pageCount ? buildReviewsListHref({ page: page + 1, q, categorySlug }) : null;

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-6"
      aria-label="Pagination"
    >
      {prev ? (
        <Link
          href={prev}
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Previous
        </Link>
      ) : (
        <span className="text-sm text-slate-400">Previous</span>
      )}
      <span className="text-sm text-slate-500 dark:text-slate-400">
        Page {page} of {pageCount}
      </span>
      {next ? (
        <Link
          href={next}
          className={cn(
            "rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800",
          )}
        >
          Next
        </Link>
      ) : (
        <span className="text-sm text-slate-400">Next</span>
      )}
    </nav>
  );
}
