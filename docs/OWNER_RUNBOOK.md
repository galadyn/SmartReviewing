# Owner runbook — SmartReviewing CMS

For **staff** who publish reviews. Technical setup stays in [`README.md`](../README.md) and [`CMS_SETUP.md`](../CMS_SETUP.md).

## Roles

| Role | What they can do |
|------|------------------|
| **ADMIN** | Full CMS access (same as editor for this app’s features). |
| **EDITOR** | Create, edit, and publish reviews in `/admin`. |
| **USER** | Public site only; **cannot** open `/admin` (redirected to home). |

Roles are stored on the `User` record in the database. Promote users via Prisma Studio, SQL, or a future admin screen.

## Sign in

1. Go to **`/auth/signin`** (or **`/admin`** — you will be redirected to sign in).
2. Use **email + password** from **bootstrap** env (`ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD`) — or OAuth if your deployment enabled GitHub/Google in `src/auth.ts`.

First successful bootstrap login **creates or upgrades** the user to **ADMIN**.

## Draft → publish

1. **`/admin`** — dashboard lists all reviews (draft, published, archived).
2. **New review** — title, slug (URL), rating (1–5), category, body (TipTap), optional gallery JSON.
3. **Status**
   - **Draft** — not shown on `/reviews` or public API.
   - **Published** — visible; `publishedAt` is set automatically on **first** publish.
   - **Archived** — hidden from public lists (same as draft for visitors).
4. Save; use **Published** when ready.

## Media

- Inline images: toolbar → image → uploads to **`public/uploads/reviews/`** (see `CMS_SETUP.md` for production).
- Optional **`images`** JSON on the review for extra structured assets.
- Reasonable limits: very large HTML or hundreds of images will hurt performance — keep pages focused.

## Public site

- **`/reviews`** — search (`q`), category filter, pagination.
- **`/api/reviews`** — JSON for integrations (published only).

## Support

- Auth or DB issues: check `AUTH_URL`, `DATABASE_URL`, and logs.
- Content wrong: edit in `/admin`, confirm status **Published**.
