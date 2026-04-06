import { ReviewStatus } from "@prisma/client";

/** When creating a review: set first publish time if status is PUBLISHED. */
export function publishedAtOnCreate(
  status: ReviewStatus,
  publishedAt: Date | null | undefined,
): Date | null | undefined {
  if (status === ReviewStatus.PUBLISHED) {
    return publishedAt ?? new Date();
  }
  return publishedAt ?? null;
}

export function publishedAtOnUpdate(
  patch: { status?: ReviewStatus; publishedAt?: Date | null | undefined },
  existing: { status: ReviewStatus; publishedAt: Date | null },
): Date | null | undefined {
  if (patch.publishedAt !== undefined) {
    return patch.publishedAt;
  }
  if (patch.status === undefined) {
    return undefined;
  }
  if (patch.status === ReviewStatus.PUBLISHED) {
    if (existing.status === ReviewStatus.PUBLISHED) {
      return undefined;
    }
    return existing.publishedAt ?? new Date();
  }
  return null;
}
