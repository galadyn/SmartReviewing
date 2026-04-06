import Link from "next/link";

export function PublicSiteHeader() {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--card)]/80 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          SmartReviewing
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <Link
            href="/reviews"
            className="text-slate-600 transition hover:text-[var(--accent)] dark:text-slate-400"
          >
            Reviews
          </Link>
          <Link
            href="/admin"
            className="text-slate-600 transition hover:text-[var(--accent)] dark:text-slate-400"
          >
            CMS
          </Link>
        </nav>
      </div>
    </header>
  );
}
