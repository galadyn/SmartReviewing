/**
 * Build `/reviews` URL with query params (filters + pagination).
 */
export function buildReviewsListHref(opts: {
  categorySlug?: string;
  q?: string;
  page?: number;
}): string {
  const params = new URLSearchParams();
  if (opts.q) params.set("q", opts.q);
  if (opts.categorySlug) params.set("categorySlug", opts.categorySlug);
  if (opts.page && opts.page > 1) params.set("page", String(opts.page));
  const s = params.toString();
  return s ? `/reviews?${s}` : "/reviews";
}
