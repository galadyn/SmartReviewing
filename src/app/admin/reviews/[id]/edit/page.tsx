import { notFound } from "next/navigation";

import { ReviewForm, type ReviewFormInitial } from "@/components/admin/review-form";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export default async function EditReviewPage(props: Params) {
  const { id } = await props.params;

  const [review, categories] = await Promise.all([
    prisma.review.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        slug: true,
        rating: true,
        body: true,
        status: true,
        categoryId: true,
        images: true,
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!review) notFound();

  const initial: ReviewFormInitial = {
    id: review.id,
    title: review.title,
    slug: review.slug,
    rating: review.rating,
    body: review.body,
    status: review.status,
    categoryId: review.categoryId,
    images: review.images,
  };

  return <ReviewForm categories={categories} review={initial} />;
}
