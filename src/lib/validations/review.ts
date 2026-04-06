import { ReviewStatus } from "@prisma/client";
import { z } from "zod";

/** Image entry: URL string or { url, alt? } */
export const reviewImageSchema = z.union([
  z.string().url("Each image must be a valid URL string"),
  z.object({
    url: z.string().url(),
    alt: z.string().max(500).optional(),
  }),
]);

export const slugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case");

export const createReviewSchema = z.object({
  title: z.string().min(1).max(300),
  slug: slugSchema,
  rating: z.number().int().min(1).max(5),
  body: z.string().min(1).max(500_000),
  images: z.array(reviewImageSchema).max(50).optional().nullable(),
  categoryId: z.string().cuid(),
  /** Required when using CMS API key (no session); ignored when using session auth */
  authorId: z.string().cuid().optional(),
  status: z.nativeEnum(ReviewStatus).default(ReviewStatus.DRAFT),
  publishedAt: z.coerce.date().optional().nullable(),
});

export const updateReviewSchema = createReviewSchema.partial().omit({ authorId: true });

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;

export const listReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  categorySlug: z.string().optional(),
  q: z.string().max(200).optional(),
});
