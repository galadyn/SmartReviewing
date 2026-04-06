import { ReviewStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

import { jsonError, jsonZodError } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { publishedAtOnCreate } from "@/lib/publish";
import { requireAdminOrApiKey } from "@/lib/require-admin";
import { createReviewSchema } from "@/lib/validations/review";
import { serializeAdminReview } from "@/lib/review-serialize";

/**
 * Admin: list reviews (all statuses). Query: page, pageSize, status, categorySlug, q
 */
export async function GET(request: NextRequest) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  const url = request.nextUrl.searchParams;
  const page = Math.max(1, Number(url.get("page")) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(url.get("pageSize")) || 20));
  const statusRaw = url.get("status") ?? undefined;
  const status =
    statusRaw && Object.values(ReviewStatus).includes(statusRaw as ReviewStatus)
      ? (statusRaw as ReviewStatus)
      : undefined;
  const categorySlug = url.get("categorySlug") ?? undefined;
  const q = url.get("q") ?? undefined;
  const skip = (page - 1) * pageSize;

  const where = {
    ...(status ? { status } : {}),
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { slug: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      orderBy: [{ updatedAt: "desc" }],
      skip,
      take: pageSize,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        author: { select: { id: true, name: true, email: true, image: true } },
      },
    }),
  ]);

  return NextResponse.json({
    data: rows.map(serializeAdminReview),
    meta: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) },
  });
}

/**
 * Admin: create review (CMS / editors). API key must send authorId.
 */
export async function POST(request: NextRequest) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = createReviewSchema.safeParse(body);
  if (!parsed.success) return jsonZodError(parsed.error);

  const data = parsed.data;
  let authorId: string;
  if (gate.via === "apiKey") {
    if (!data.authorId) {
      return jsonError("authorId is required when using API key authentication", 400);
    }
    authorId = data.authorId;
  } else {
    authorId = gate.userId!;
  }

  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return jsonError("categoryId not found", 400);

  const author = await prisma.user.findUnique({ where: { id: authorId } });
  if (!author) return jsonError("authorId not found", 400);

  const resolvedPublished = publishedAtOnCreate(data.status, data.publishedAt ?? undefined);

  try {
    const review = await prisma.review.create({
      data: {
        title: data.title,
        slug: data.slug,
        rating: data.rating,
        body: data.body,
        images: data.images === null ? undefined : data.images,
        status: data.status,
        publishedAt: resolvedPublished ?? undefined,
        categoryId: data.categoryId,
        authorId,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        author: { select: { id: true, name: true, email: true, image: true } },
      },
    });
    return NextResponse.json({ data: serializeAdminReview(review) }, { status: 201 });
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2002") {
      return jsonError("Slug already exists", 409);
    }
    throw e;
  }
}
