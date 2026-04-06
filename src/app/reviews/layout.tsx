import Link from "next/link";

export default function ReviewsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--border)] bg-[var(--card)]/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="text-sm font-semibold text-slate-900 transition hover:text-[var(--accent)] dark:text-slate-100">
            ← SmartReviewing
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/reviews" className="font-medium text-[var(--accent)]">
              Reviews
            </Link>
            <Link
              href="/admin"
              className="text-slate-600 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
            >
              CMS
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
    </div>
  );
}
