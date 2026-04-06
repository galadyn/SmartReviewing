import { NextRequest, NextResponse } from "next/server";

import { jsonError, jsonZodError } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { publishedAtOnUpdate } from "@/lib/publish";
import { requireAdminOrApiKey } from "@/lib/require-admin";
import { updateReviewSchema } from "@/lib/validations/review";
import { serializeAdminReview } from "@/lib/review-serialize";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: Params) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  const { id } = await context.params;

  const review = await prisma.review.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      author: { select: { id: true, name: true, email: true, image: true } },
    },
  });

  if (!review) return jsonError("Not found", 404);

  return NextResponse.json({ data: serializeAdminReview(review) });
}

export async function PATCH(request: NextRequest, context: Params) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = updateReviewSchema.safeParse(body);
  if (!parsed.success) return jsonZodError(parsed.error);

  const data = parsed.data;
  if (data.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) return jsonError("categoryId not found", 400);
  }

  const existing = await prisma.review.findUnique({ where: { id } });
  if (!existing) return jsonError("Not found", 404);

  const nextPublishedAt = publishedAtOnUpdate(
    { status: data.status, publishedAt: data.publishedAt },
    { status: existing.status, publishedAt: existing.publishedAt },
  );

  try {
    const review = await prisma.review.update({
      where: { id },
      data: {
        ...("title" in data && data.title !== undefined ? { title: data.title } : {}),
        ...("slug" in data && data.slug !== undefined ? { slug: data.slug } : {}),
        ...("rating" in data && data.rating !== undefined ? { rating: data.rating } : {}),
        ...("body" in data && data.body !== undefined ? { body: data.body } : {}),
        ...("images" in data && data.images !== undefined
          ? { images: data.images === null ? undefined : data.images }
          : {}),
        ...("status" in data && data.status !== undefined ? { status: data.status } : {}),
        ...(nextPublishedAt !== undefined ? { publishedAt: nextPublishedAt } : {}),
        ...("categoryId" in data && data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        author: { select: { id: true, name: true, email: true, image: true } },
      },
    });
    return NextResponse.json({ data: serializeAdminReview(review) });
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e) {
      const code = (e as { code: string }).code;
      if (code === "P2025") return jsonError("Not found", 404);
      if (code === "P2002") return jsonError("Slug already exists", 409);
    }
    throw e;
  }
}

export async function DELETE(request: NextRequest, context: Params) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  const { id } = await context.params;

  try {
    await prisma.review.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2025") {
      return jsonError("Not found", 404);
    }
    throw e;
  }
}
