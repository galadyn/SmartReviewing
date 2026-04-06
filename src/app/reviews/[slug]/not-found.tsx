import Link from "next/link";

export default function ReviewNotFound() {
  return (
    <div className="mx-auto max-w-lg px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-50">Review not found</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        This review may have been unpublished or the link is incorrect.
      </p>
      <Link
        href="/reviews"
        className="mt-6 inline-block rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
      >
        Back to reviews
      </Link>
    </div>
  );
}
