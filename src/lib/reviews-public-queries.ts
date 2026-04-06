import { ReviewStatus } from "@prisma/client";
import { cache } from "react";

import { prisma } from "@/lib/prisma";
import type { ReviewWithRelations } from "@/lib/review-serialize";

type ListParams = {
  page: number;
  pageSize: number;
  categorySlug?: string;
  q?: string;
};

/**
 * Public listing (published only). Mirrors GET /api/reviews filters.
 */
export async function listPublishedReviews(params: ListParams): Promise<{
  rows: ReviewWithRelations[];
  total: number;
  page: number;
  pageSize: number;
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
      include: {
        category: { select: { id: true, name: true, slug: true } },
        author: { select: { id: true, name: true, email: true, image: true } },
      },
    }),
  ]);

  return { rows, total, page, pageSize };
}

export const getPublishedReviewBySlug = cache(async function getPublishedReviewBySlug(
  slug: string,
): Promise<ReviewWithRelations | null> {
  const review = await prisma.review.findFirst({
    where: { slug, status: ReviewStatus.PUBLISHED },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      author: { select: { id: true, name: true, email: true, image: true } },
    },
  });
  return review;
});

export type PublicCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  publishedReviewCount: number;
};

export async function listPublicCategories(): Promise<PublicCategory[]> {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { reviews: { where: { status: ReviewStatus.PUBLISHED } } } },
    },
  });

  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    publishedReviewCount: c._count.reviews,
  }));
}
