import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { plainTextExcerpt } from "@/lib/excerpt-from-html";
import { getOgImageUrlFromReview } from "@/lib/first-image-from-review";
import { getPublishedReviewBySlug } from "@/lib/public-reviews";
import { ReviewBody } from "@/components/reviews/review-body";
import { StarRating } from "@/components/reviews/star-rating";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("en", {
      dateStyle: "long",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const review = await getPublishedReviewBySlug(slug);
  if (!review) {
    return { title: "Review not found" };
  }

  const description = plainTextExcerpt(review.body, 180);
  const image = getOgImageUrlFromReview(review);

  return {
    title: review.title,
    description,
    openGraph: {
      title: review.title,
      description,
      type: "article",
      publishedTime: review.publishedAt?.toISOString() ?? review.createdAt.toISOString(),
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: review.title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ReviewDetailPage({ params }: Props) {
  const { slug } = await params;
  const review = await getPublishedReviewBySlug(slug);
  if (!review) notFound();

  const dateIso = review.publishedAt?.toISOString() ?? review.createdAt.toISOString();
  const authorName = review.author.name ?? "Author";

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-sm">
        <Link
          href="/reviews"
          className="font-medium text-[var(--accent)] underline-offset-4 hover:underline"
        >
          ← All reviews
        </Link>
      </p>

      <article className="mt-6">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {review.category.name}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {review.title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <StarRating rating={review.rating} size="md" />
          <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
            {review.author.image ? (
              <img
                src={review.author.image}
                alt=""
                width={36}
                height={36}
                className="rounded-full border border-[var(--border)]"
              />
            ) : null}
            <div>
              <span className="font-medium text-slate-800 dark:text-slate-200">{authorName}</span>
              <span className="mx-2 text-slate-400">·</span>
              <time dateTime={dateIso}>{formatDate(dateIso)}</time>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--border)] pt-10">
          <ReviewBody html={review.body} />
        </div>
      </article>
    </main>
  );
}
