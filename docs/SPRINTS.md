# SmartReviewing — sprint plan

**Product:** Production-ready reviewing site: visitors read/search reviews; staff create/edit/publish via a CMS admin.  
**As-built stack:** TypeScript, **Next.js 15** (App Router), **Tailwind**, **PostgreSQL + Prisma**, **NextAuth**, **custom admin** at `/admin` (not Payload — see [`docs/adr/0002-stack-prisma-custom-admin.md`](./adr/0002-stack-prisma-custom-admin.md)).  
**Historical note:** [`docs/adr/0001-cms-payload.md`](./adr/0001-cms-payload.md) recorded an earlier Payload direction; delivery followed ADR 0002 instead.

**Communication:** [`docs/AGENT_COMMUNICATION_GUIDE.md`](./AGENT_COMMUNICATION_GUIDE.md).

### Agent roles (use everywhere)

| Agent role | Focus |
|------------|--------|
| **Project Manager** | Scope, sprints, priorities, sign-off |
| **Frontend Architect** | Next.js UI, RSC/pages, Tailwind, public UX |
| **Backend Architect** | Prisma, APIs, auth, caching/revalidation, types/Zod |
| **CMS Specialist** | Editor UX in `/admin`, content model alignment, seed data, owner runbooks |
| **QA & Integrator** | E2E, a11y, security checks, deploy readiness |

---

## Implementation review (as of last audit)

Use this to see **what is already in the repo** vs **what is still planned**.

### Done — foundation & data

| Area | Evidence |
|------|----------|
| Next.js + TS + Tailwind | `package.json`, `src/app/**` |
| PostgreSQL + Prisma | `prisma/schema.prisma`, `src/lib/prisma.ts` |
| Auth (NextAuth) + roles | `src/auth.ts`, `UserRole`, `src/app/api/auth/**` |
| Domain model | `Category`, `Review` with `ReviewStatus` (DRAFT / PUBLISHED / ARCHIVED), rating 1–5, rich `body`, `images` JSON |
| Validation | Zod in `src/lib/validations/**` |
| Public read API | `GET /api/reviews` (pagination `page`, `pageSize`, filter `categorySlug`, **search** `q` on title/body), `GET /api/reviews/[slug]` |
| Categories API | `GET /api/categories` |
| Admin API | CRUD under `src/app/api/admin/**` (reviews, categories, upload) |
| Admin UI | `/admin` dashboard, new/edit review with TipTap (`src/app/admin/**`, `src/components/admin/**`) |
| Publish helpers | `src/lib/publish.ts` (publishedAt rules) |

### Partially done / gaps

| Gap | Notes |
|-----|--------|
| **Public review pages** | **`/reviews`** listing + **`/reviews/[slug]`** detail: `ReviewCard`, stars, category filters, search `q`, pagination; body HTML sanitized (`sanitize-html`); home promotes **Browse reviews** (API link secondary). |
| **SEO** | **Done (Sprint 6):** `metadataBase` via `AUTH_URL` / `NEXTAUTH_URL` (`src/lib/site-url.ts`); listing + detail `generateMetadata` + OG/Twitter; `robots.txt` + `sitemap.xml` (sitemap skips DB if `DATABASE_URL` unset at build). |
| **ISR / on-demand revalidation** | Not implemented; public routes are dynamic. **Optional** if you later add heavy caching (`revalidateTag` + admin hooks). |
| **Seed data** | **`prisma/seed.ts`:** 4 categories, **10 published** + **3 draft** reviews; author = `ADMIN_BOOTSTRAP_EMAIL` or `demo@smartreviewing.local`. |
| **Root README** | **`README.md`** + **`CMS_SETUP.md`**. |
| **E2E / QA** | **Playwright** — `e2e/smoke.spec.ts`, `npm run test:e2e`; **GitHub Actions** — [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) (Postgres service + seed + E2E on push). |
| **Owner + security docs** | **`docs/OWNER_RUNBOOK.md`**, **`docs/SECURITY.md`**, **`docs/RELEASE_CHECKLIST.md`**. |
| **Docs vs code** | Prior sprint footers claimed Payload not installed — **out of date**; stack is Prisma admin (this file replaces that). |

### Verdict

**Sprints 5–8** are **implemented** in repo (public site, SEO, README, seed, runbook, E2E smoke, security checklist, release checklist). **S7-1** on-demand revalidation remains **optional**. **S8-5** (go/no-go): PM signs [`RELEASE_CHECKLIST.md`](./RELEASE_CHECKLIST.md) when ready.

---

## Sprint overview — forward work (revised)

| Sprint | Theme | Exit criteria (summary) |
|--------|--------|---------------------------|
| **Sprint 5** | Public review experience | `/reviews`, `/reviews/[slug]`, cards + rating; consume existing APIs or server-side Prisma |
| **Sprint 6** | SEO + discoverability | `generateMetadata`, OG, sitemap optional; home promotes browsing |
| **Sprint 7** | Cache + ops | On-demand revalidation **if** pages are cached; env/deploy README; optional ISR tags |
| **Sprint 8** | Content + QA + launch | Rich seed; owner runbook; E2E smoke; security pass; go/no-go |

Dependencies: **5 → 6** (metadata needs routes); **7** can overlap **6** for revalidate; **8** last.

---

## Sprint 5 — Public review UX

**Status:** **Done** (implemented in repo: `/reviews`, `/reviews/[slug]`, home CTA, search + filters + pagination).

**Goal:** Visitors use the site, not only the JSON API.

| ID | Task | Owner |
|----|------|--------|
| S5-1 | `/reviews` listing: fetch published reviews (server component + `fetch` to same-origin API or Prisma directly); show title, excerpt/summary, rating, category, date | Frontend Architect |
| S5-2 | `/reviews/[slug]` detail: full body rendering (sanitize if HTML), images, rating, author display | Frontend Architect |
| S5-3 | Shared components: `ReviewCard`, star/rating, layout consistent with `src/app/layout.tsx` | Frontend Architect |
| S5-4 | Wire home page: prominent links to `/reviews` + keep API link optional | Frontend Architect |
| S5-5 | Search UI: client or RSC form posting `q` to listing (same behavior as `GET /api/reviews?q=`) | Frontend Architect |

**Agent roles → tasks**

| Agent role | Task IDs |
|------------|----------|
| Frontend Architect | S5-1 — S5-5 |
| Backend Architect | *(support only if new API fields or server helpers needed)* |

**Done when:** Published reviews render on listing and detail; drafts never appear (reuse same filters as public API).

---

## Sprint 6 — SEO & polish

**Status:** **Done** — metadata, OG/Twitter, `robots.txt`, `sitemap.xml`, `getSiteUrl()`.

**Goal:** Shareable pages and clear metadata.

| ID | Task | Owner |
|----|------|--------|
| S6-1 | `generateMetadata` on listing and detail; titles/descriptions from review fields | Frontend Architect |
| S6-2 | Open Graph: title, description, image from first image or default | Frontend Architect |
| S6-3 | Optional: `robots.txt` / `sitemap.xml` routes for published slugs | Backend Architect + Frontend Architect |

**Agent roles → tasks**

| Agent role | Task IDs |
|------------|----------|
| Frontend Architect | S6-1, S6-2 |
| Backend Architect | S6-3 *(joint)* |

**Done when:** Social previews acceptable; no duplicate titles on sample reviews.

---

## Sprint 7 — Caching & deployment

**Status:** **Partially done** — `README.md` (S7-2) shipped; **S7-1** revalidation optional for current dynamic routes; **S7-3** align `CMS_SETUP.md` env names with `AUTH_URL` when editing docs.

**Goal:** Safe production behavior and clear ops story.

| ID | Task | Owner |
|----|------|--------|
| S7-1 | If using `fetch` with Next cache: add `revalidateTag` + POST `/api/revalidate` (secret) called from admin routes after review mutations | Backend Architect |
| S7-2 | Root `README.md`: install, `DATABASE_URL`, auth env vars, `db:push` / migrate, `db:seed`, `dev`, `build` | Backend Architect |
| S7-3 | Align `CMS_SETUP.md` with final env var names and production notes | CMS Specialist + Backend Architect |

**Agent roles → tasks**

| Agent role | Task IDs |
|------------|----------|
| Backend Architect | S7-1, S7-2 |
| CMS Specialist | S7-3 |

**Done when:** Documented path from clone → running app; revalidation documented or explicitly “N/A” if fully dynamic.

---

## Sprint 8 — Seed, runbook, QA, launch

**Status:** **Done** — rich seed (`prisma/seed.ts`), [`OWNER_RUNBOOK.md`](./OWNER_RUNBOOK.md), Playwright [`e2e/smoke.spec.ts`](../e2e/smoke.spec.ts), [`SECURITY.md`](./SECURITY.md), [`RELEASE_CHECKLIST.md`](./RELEASE_CHECKLIST.md).

**Goal:** Demo-ready data and release confidence.

| ID | Task | Owner |
|----|------|--------|
| S8-1 | Extend `prisma/seed.ts`: 8–12 **published** reviews across categories + a few drafts (for admin demos) | CMS Specialist + Backend Architect |
| S8-2 | Owner runbook: roles (ADMIN/EDITOR), sign-in, draft → publish, media limits | CMS Specialist |
| S8-3 | E2E: home → `/reviews` → detail; search with `q` | QA & Integrator |
| S8-4 | Security: admin routes require auth; no secrets in client; revalidate secret if used | QA & Integrator |
| S8-5 | Go/no-go | Project Manager |

**Agent roles → tasks**

| Agent role | Task IDs |
|------------|----------|
| CMS Specialist | S8-1 *(joint)*, S8-2 |
| Backend Architect | S8-1 *(joint)* |
| QA & Integrator | S8-3, S8-4 |
| Project Manager | S8-5 |

**Done when:** Stakeholder can browse real-looking reviews and operate admin without engineer help.

---

## Archived: original Payload-based sprint IDs (S0–S4)

The following table is **retained for history** only. Execution status is reflected in **Implementation review** above; **do not** use S0–S4 for new assignments unless you migrate to Payload.

| Sprint | Theme |
|--------|--------|
| S0 | Repo + Payload wired |
| S1 | Collections + read path |
| S2 | Revalidation + search |
| S3 | Public UI + SEO |
| S4 | Owner docs + QA + launch |

Payload-specific tasks are **not** tracked as active; Prisma admin equivalents are largely **already shipped** (admin + public API + search).

---

## Dependencies

```text
Sprint 5 (public pages)
    → Sprint 6 (SEO)
        → Sprint 7 (cache + deploy docs)
            → Sprint 8 (seed + QA + launch)
```

---

## How to use with agents

- **Active planning:** MVP backlog **S5–S8 complete**; future work = new ADR/sprints as needed.
- Schema or auth changes: update **ADR 0002** appendix or new ADR + this file; notify **ALL**.

### Current status (PM line — edit when sprint moves)

| Field | Value |
|-------|--------|
| **Active sprint** | **MVP complete** — PM sign-off recorded [`RELEASE_CHECKLIST.md`](./RELEASE_CHECKLIST.md) (2026-04-06) |
| **Blockers** | None |

### QA & Integrator (wrap)

| Field | Value |
|-------|--------|
| **E2E** | `npm run test:e2e` — home, `/reviews`, search `q`, detail when seeded. Requires `DATABASE_URL`, migrations, `db:seed`, and `npx playwright install chromium`. |
| **Security** | See [`SECURITY.md`](./SECURITY.md); admin layout + `requireAdminOrApiKey` documented. |

*Last QA update: Sprint 8 — Playwright smoke + security doc shipped.*

---

*Last revised: stack audit + forward sprints (ADR 0002).*
