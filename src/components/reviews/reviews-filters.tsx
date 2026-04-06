import { ReviewStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type Props = {
  q?: string;
  categorySlug?: string;
};

export async function ReviewsFiltersToolbar({ q, categorySlug }: Props) {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: {
      name: true,
      slug: true,
      _count: { select: { reviews: { where: { status: ReviewStatus.PUBLISHED } } } },
    },
  });

  return (
    <form
      action="/reviews"
      method="get"
      className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end"
    >
      <div className="min-w-0 flex-1 sm:max-w-md">
        <label
          htmlFor="review-search"
          className="block text-xs font-medium text-slate-500 dark:text-slate-400"
        >
          Search
        </label>
        <input
          id="review-search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search titles or body…"
          className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:text-slate-100"
        />
      </div>
      <div className="w-full min-w-[12rem] sm:w-48">
        <label
          htmlFor="category-slug"
          className="block text-xs font-medium text-slate-500 dark:text-slate-400"
        >
          Category
        </label>
        <select
          id="category-slug"
          name="categorySlug"
          defaultValue={categorySlug ?? ""}
          className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({c._count.reviews})
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
      >
        Apply
      </button>
    </form>
  );
}
