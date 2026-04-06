import type { Category, Review, User } from "@prisma/client";

export type ReviewWithRelations = Review & {
  category: Pick<Category, "id" | "name" | "slug">;
  author: Pick<User, "id" | "name" | "email" | "image">;
};

export function serializePublicReview(r: ReviewWithRelations) {
  return {
    id: r.id,
    title: r.title,
    slug: r.slug,
    rating: r.rating,
    body: r.body,
    images: r.images,
    publishedAt: r.publishedAt?.toISOString() ?? null,
    createdAt: r.createdAt.toISOString(),
    category: r.category,
    author: {
      id: r.author.id,
      name: r.author.name,
      image: r.author.image,
    },
  };
}

export function serializeAdminReview(r: ReviewWithRelations) {
  const base = serializePublicReview(r);
  return {
    ...base,
    status: r.status,
    updatedAt: r.updatedAt.toISOString(),
    author: {
      ...base.author,
      email: r.author.email,
    },
  };
}
