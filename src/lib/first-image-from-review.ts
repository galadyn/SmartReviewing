import type { Review } from "@prisma/client";

type ImageEntry = string | { url: string; alt?: string };

function parseImages(images: Review["images"]): ImageEntry[] {
  if (!images || !Array.isArray(images)) return [];
  return images as ImageEntry[];
}

/** First absolute or site-relative image URL for OG (inline HTML or `images` JSON). */
export function getOgImageUrlFromReview(review: Pick<Review, "body" | "images">): string | undefined {
  for (const entry of parseImages(review.images)) {
    const url = typeof entry === "string" ? entry : entry?.url;
    if (url && (url.startsWith("http") || url.startsWith("/"))) return url;
  }
  const m = review.body.match(/<img[^>]+src=["']([^"']+)["']/i);
  const src = m?.[1];
  if (src && (src.startsWith("http") || src.startsWith("/"))) return src;
  return undefined;
}
