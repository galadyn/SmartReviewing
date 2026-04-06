import { ReviewStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

/**
 * Public: list categories (for filters / nav).
 */
export async function GET() {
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

  return NextResponse.json({
    data: categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      publishedReviewCount: c._count.reviews,
    })),
  });
}
