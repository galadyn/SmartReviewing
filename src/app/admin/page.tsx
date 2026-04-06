import { ReviewStatus } from "@prisma/client";
import Link from "next/link";

import { prisma } from "@/lib/prisma";

function statusStyle(status: ReviewStatus) {
  switch (status) {
    case "PUBLISHED":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200";
    case "DRAFT":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200";
    case "ARCHIVED":
      return "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200";
    default:
      return "bg-slate-100 text-slate-800";
  }
}

export default async function AdminDashboardPage() {
  const reviews = await prisma.review.findMany({
    orderBy: [{ updatedAt: "desc" }],
    take: 100,
    include: {
      category: { select: { id: true, name: true, slug: true } },
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reviews</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Create, edit, and publish without touching code.</p>
        </div>
        <Link
          href="/admin/reviews/new"
          className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
        >
          New review
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border)] bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-slate-900/50 dark:text-slate-400">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="hidden px-4 py-3 sm:table-cell">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="hidden px-4 py-3 md:table-cell">Updated</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {reviews.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  No reviews yet.{" "}
                  <Link href="/admin/reviews/new" className="font-medium text-[var(--accent)] underline-offset-4 hover:underline">
                    Create one
                  </Link>
                  .
                </td>
              </tr>
            ) : (
              reviews.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/30">
                  <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                    <span className="line-clamp-2">{r.title}</span>
                    <span className="mt-0.5 block text-xs font-normal text-slate-500">/{r.slug}</span>
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-300 sm:table-cell">{r.category.name}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle(r.status)}`}>
                      {r.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 dark:text-slate-400 md:table-cell">
                    {r.updatedAt.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/reviews/${r.id}/edit`}
                      className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
