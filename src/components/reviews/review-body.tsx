import { sanitizeReviewHtml } from "@/lib/sanitize-review-html";

type Props = {
  html: string;
};

/** Renders TipTap HTML from trusted staff-only CMS after sanitization. */
export function ReviewBody({ html }: Props) {
  const safe = sanitizeReviewHtml(html);

  return (
    <div
      className="prose prose-slate max-w-none dark:prose-invert prose-headings:scroll-mt-20 prose-a:text-[var(--accent)] prose-img:rounded-lg"
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
