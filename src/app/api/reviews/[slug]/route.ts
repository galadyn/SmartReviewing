import { ReviewStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { jsonError } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { serializePublicReview } from "@/lib/review-serialize";

type Params = { params: Promise<{ slug: string }> };

/**
 * Public: single published review by slug.
 */
export async function GET(_request: NextRequest, context: Params) {
  const { slug } = await context.params;

  const review = await prisma.review.findFirst({
    where: { slug, status: ReviewStatus.PUBLISHED },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      author: { select: { id: true, name: true, email: true, image: true } },
    },
  });

  if (!review) return jsonError("Not found", 404);

  return NextResponse.json({ data: serializePublicReview(review) });
}
