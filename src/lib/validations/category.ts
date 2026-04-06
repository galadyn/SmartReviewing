import { z } from "zod";

import { slugSchema } from "./review";

export const createCategorySchema = z.object({
  name: z.string().min(1).max(200),
  slug: slugSchema,
  description: z.string().max(5000).optional().nullable(),
});

export const updateCategorySchema = createCategorySchema.partial();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
