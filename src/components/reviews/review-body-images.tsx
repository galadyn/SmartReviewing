import type { Prisma } from "@prisma/client";

export type NormalizedImage = { url: string; alt?: string };

function isHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeReviewImages(images: Prisma.JsonValue | null | undefined): NormalizedImage[] {
  if (images == null) return [];
  if (!Array.isArray(images)) return [];

  const out: NormalizedImage[] = [];
  for (const item of images) {
    if (typeof item === "string") {
      if (isHttpUrl(item)) out.push({ url: item });
      continue;
    }
    if (item && typeof item === "object" && !Array.isArray(item) && "url" in item) {
      const u = (item as { url?: unknown }).url;
      if (typeof u === "string" && isHttpUrl(u)) {
        const alt = (item as { alt?: unknown }).alt;
        out.push({
          url: u,
          alt: typeof alt === "string" ? alt : undefined,
        });
      }
    }
  }
  return out;
}

type ReviewBodyImagesProps = {
  images: Prisma.JsonValue | null | undefined;
};

/**
 * Renders gallery images stored on the review (below HTML body).
 */
export function ReviewBodyImages({ images }: ReviewBodyImagesProps) {
  const list = normalizeReviewImages(images);
  if (list.length === 0) return null;

  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {list.map((img, i) => (
        <li key={`${img.url}-${i}`} className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element -- CMS URLs are arbitrary hosts */}
          <img src={img.url} alt={img.alt ?? ""} className="h-auto w-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
        </li>
      ))}
    </ul>
  );
}
