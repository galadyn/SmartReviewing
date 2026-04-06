import { PrismaClient, ReviewStatus } from "@prisma/client";

const prisma = new PrismaClient();

/** Author for seeded reviews: same email as bootstrap admin when set (so your login owns the content). */
function authorEmail(): string {
  return process.env.ADMIN_BOOTSTRAP_EMAIL?.trim() || "demo@smartreviewing.local";
}

const categories = [
  {
    name: "General",
    slug: "general",
    description: "Default category (seeded)",
  },
  {
    name: "Electronics",
    slug: "electronics",
    description: "Gadgets and gear",
  },
  {
    name: "Books",
    slug: "books",
    description: "Reading notes",
  },
  {
    name: "Food & drink",
    slug: "food-drink",
    description: "Restaurants and products",
  },
] as const;

type SeedReview = {
  slug: string;
  title: string;
  rating: number;
  categorySlug: (typeof categories)[number]["slug"];
  status: ReviewStatus;
  body: string;
  publishedAt?: Date | null;
};

const reviews: SeedReview[] = [
  {
    slug: "wireless-earbuds-long-term",
    title: "Wireless earbuds that finally fit",
    rating: 5,
    categorySlug: "electronics",
    status: ReviewStatus.PUBLISHED,
    body: `<p>After three months of daily use, the fit is still comfortable and the case holds a solid charge.</p><p>ANC is strong enough for the commute; transparency mode works well for quick conversations.</p>`,
    publishedAt: new Date("2025-11-12T10:00:00Z"),
  },
  {
    slug: "compact-mechanical-keyboard",
    title: "Compact mechanical keyboard for small desks",
    rating: 4,
    categorySlug: "electronics",
    status: ReviewStatus.PUBLISHED,
    body: `<p>Great switches out of the box; stabilizers needed a little lube but nothing unusual.</p><p>Bluetooth pairing is reliable across laptop and tablet.</p>`,
    publishedAt: new Date("2025-12-01T14:30:00Z"),
  },
  {
    slug: "novel-thriller-pacing",
    title: "A thriller with uneven pacing",
    rating: 3,
    categorySlug: "books",
    status: ReviewStatus.PUBLISHED,
    body: `<p>The first half hooks you immediately; the middle drags with repetitive scenes.</p><p>The ending lands well enough to recommend for genre fans.</p>`,
    publishedAt: new Date("2025-10-20T09:00:00Z"),
  },
  {
    slug: "cookbook-weeknight-meals",
    title: "Weeknight meals cookbook — practical recipes",
    rating: 5,
    categorySlug: "books",
    status: ReviewStatus.PUBLISHED,
    body: `<p>Clear instructions and realistic prep times. We cooked eight recipes in two weeks without a single flop.</p>`,
    publishedAt: new Date("2026-01-05T12:00:00Z"),
  },
  {
    slug: "neighborhood-cafe-espresso",
    title: "Neighborhood café: espresso and pastries",
    rating: 4,
    categorySlug: "food-drink",
    status: ReviewStatus.PUBLISHED,
    body: `<p>Consistent shots and friendly staff. Pastries are baked in-house; the almond croissant is a standout.</p>`,
    publishedAt: new Date("2025-09-15T08:00:00Z"),
  },
  {
    slug: "plant-based-snack-bars",
    title: "Plant-based snack bars — taste test",
    rating: 3,
    categorySlug: "food-drink",
    status: ReviewStatus.PUBLISHED,
    body: `<p>Texture is chewy in a good way; chocolate flavor is mild. Good for travel, not a meal replacement.</p>`,
    publishedAt: new Date("2025-12-18T16:45:00Z"),
  },
  {
    slug: "budget-smartphone-camera",
    title: "Budget smartphone: camera in daylight",
    rating: 4,
    categorySlug: "electronics",
    status: ReviewStatus.PUBLISHED,
    body: `<p>Daylight photos are sharp with natural colors. Low light is noisy but acceptable for the price point.</p>`,
    publishedAt: new Date("2026-02-01T11:20:00Z"),
  },
  {
    slug: "standing-desk-mat",
    title: "Anti-fatigue mat for standing desks",
    rating: 4,
    categorySlug: "general",
    status: ReviewStatus.PUBLISHED,
    body: `<p>Firm enough for support, soft enough for long calls. Edges have not curled after two months.</p>`,
    publishedAt: new Date("2025-08-22T13:00:00Z"),
  },
  {
    slug: "sci-fi-anthology-short-stories",
    title: "Sci-fi anthology: standout short stories",
    rating: 5,
    categorySlug: "books",
    status: ReviewStatus.PUBLISHED,
    body: `<p>Three stories alone justify the purchase. A few weaker entries, but overall a strong collection.</p>`,
    publishedAt: new Date("2025-07-30T19:00:00Z"),
  },
  {
    slug: "reusable-water-bottle-insulated",
    title: "Insulated bottle — keeps ice overnight",
    rating: 5,
    categorySlug: "general",
    status: ReviewStatus.PUBLISHED,
    body: `<p>No leaks in a backpack, easy to clean, and ice from morning is still there after work.</p>`,
    publishedAt: new Date("2026-03-01T10:00:00Z"),
  },
  {
    slug: "draft-upcoming-laptop-review",
    title: "Upcoming: 14\" laptop review (draft)",
    rating: 4,
    categorySlug: "electronics",
    status: ReviewStatus.DRAFT,
    body: `<p><strong>Draft</strong> — testing battery and thermals this week. Full review soon.</p>`,
    publishedAt: null,
  },
  {
    slug: "draft-restaurant-roundup",
    title: "Spring restaurant roundup (draft)",
    rating: 4,
    categorySlug: "food-drink",
    status: ReviewStatus.DRAFT,
    body: `<p>Notes from three visits; waiting on one more before publishing.</p>`,
    publishedAt: null,
  },
  {
    slug: "draft-book-club-picks",
    title: "Book club picks — work in progress",
    rating: 3,
    categorySlug: "books",
    status: ReviewStatus.DRAFT,
    body: `<p>Shortlist narrowed to five titles; blurbs still being edited.</p>`,
    publishedAt: null,
  },
];

async function main() {
  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      create: { name: c.name, slug: c.slug, description: c.description },
      update: { name: c.name, description: c.description },
    });
  }

  const categoryRows = await prisma.category.findMany({
    select: { id: true, slug: true },
  });
  const categoryIdBySlug = Object.fromEntries(categoryRows.map((x) => [x.slug, x.id])) as Record<
    string,
    string
  >;

  const email = authorEmail();
  const author = await prisma.user.upsert({
    where: { email },
    create: {
      email,
      name: "Demo Admin",
      role: "ADMIN",
    },
    update: {
      name: "Demo Admin",
      role: "ADMIN",
    },
  });

  for (const r of reviews) {
    const categoryId = categoryIdBySlug[r.categorySlug];
    if (!categoryId) {
      throw new Error(`Missing category: ${r.categorySlug}`);
    }

    const publishedAt =
      r.status === ReviewStatus.PUBLISHED ? (r.publishedAt ?? new Date()) : null;

    await prisma.review.upsert({
      where: { slug: r.slug },
      create: {
        title: r.title,
        slug: r.slug,
        rating: r.rating,
        body: r.body,
        status: r.status,
        publishedAt,
        categoryId,
        authorId: author.id,
      },
      update: {
        title: r.title,
        rating: r.rating,
        body: r.body,
        status: r.status,
        publishedAt,
        categoryId,
        authorId: author.id,
      },
    });
  }

  const published = reviews.filter((x) => x.status === ReviewStatus.PUBLISHED).length;
  const drafts = reviews.filter((x) => x.status === ReviewStatus.DRAFT).length;

  console.log(
    `Seed complete: ${categories.length} categories, ${reviews.length} reviews (${published} published, ${drafts} drafts), author ${email}.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
