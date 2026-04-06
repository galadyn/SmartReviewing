import { ReviewForm } from "@/components/admin/review-form";
import { prisma } from "@/lib/prisma";

export default async function NewReviewPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  return <ReviewForm categories={categories} />;
}
