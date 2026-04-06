import { ReviewStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { ReviewWithRelations } from "@/lib/review-serialize";

const include = {
  category: { select: { id: true, name: true, slug: true } },
  author: { select: { id: true, name: true, email: true, image: true } },
} as const;

export async function listPublishedReviews(params: {
  page: number;
  pageSize: number;
  categorySlug?: string;
  q?: string;
}): Promise<{
  total: number;
  rows: ReviewWithRelations[];
  page: number;
  pageSize: number;
  pageCount: number;
}> {
  const { page, pageSize, categorySlug, q } = params;
  const skip = (page - 1) * pageSize;

  const where = {
    status: ReviewStatus.PUBLISHED,
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { body: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: pageSize,
      include,
    }),
  ]);

  return {
    total,
    rows,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getPublishedReviewBySlug(slug: string): Promise<ReviewWithRelations | null> {
  return prisma.review.findFirst({
    where: { slug, status: ReviewStatus.PUBLISHED },
    include,
  });
}
