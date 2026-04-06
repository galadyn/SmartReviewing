import Link from "next/link";

import { PublicSiteHeader } from "@/components/reviews/public-site-header";

export default function HomePage() {
  return (
    <>
      <PublicSiteHeader />
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-2xl flex-col justify-center gap-8 px-6 py-16">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            SmartReviewing
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Read published reviews on the site, or manage content in the CMS. Developers can also use the JSON API.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/reviews"
            className="rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            Browse reviews
          </Link>
          <Link
            href="/admin"
            className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            CMS dashboard
          </Link>
          <Link
            href="/api/reviews"
            className="rounded-lg border border-dashed border-[var(--border)] bg-transparent px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            Public API (JSON)
          </Link>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-500">
          Staff sign in with the admin email and password from your environment (see{" "}
          <code className="rounded bg-slate-100 px-1 dark:bg-slate-800">CMS_SETUP.md</code>).
        </p>
      </div>
    </>
  );
}
