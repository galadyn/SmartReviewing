import type { MetadataRoute } from "next";
import { ReviewStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date() },
    { url: `${base}/reviews`, lastModified: new Date() },
  ];

  if (!process.env.DATABASE_URL) {
    return staticEntries;
  }

  try {
    const reviews = await prisma.review.findMany({
      where: { status: ReviewStatus.PUBLISHED },
      select: { slug: true, updatedAt: true, publishedAt: true },
    });

    return [
      ...staticEntries,
      ...reviews.map((r) => ({
        url: `${base}/reviews/${r.slug}`,
        lastModified: r.publishedAt ?? r.updatedAt,
      })),
    ];
  } catch {
    return staticEntries;
  }
}
