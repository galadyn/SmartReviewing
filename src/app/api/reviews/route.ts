import { ReviewStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { jsonError, jsonZodError } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { listReviewsQuerySchema } from "@/lib/validations/review";
import { serializePublicReview } from "@/lib/review-serialize";

/**
 * Public: list published reviews only.
 */
export async function GET(request: NextRequest) {
  const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = listReviewsQuerySchema.safeParse(raw);
  if (!parsed.success) return jsonZodError(parsed.error);

  const { page, pageSize, categorySlug, q } = parsed.data;
  const skip = (page - 1) * pageSize;

  const where = {
    status: ReviewStatus.PUBLISHED,
    ...(categorySlug
      ? { category: { slug: categorySlug } }
      : {}),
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

  return NextResponse.json({
    data: rows.map(serializePublicReview),
    meta: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) },
  });
}
