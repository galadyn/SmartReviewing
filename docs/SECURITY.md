# Security notes — SmartReviewing

Short checklist for **Sprint 8** / release review. Not a full penetration test.

## Authentication and admin

| Item | Status |
|------|--------|
| `/admin/**` requires a signed-in session | Enforced in `src/app/admin/layout.tsx` (redirect to sign-in). |
| `/admin/**` requires **EDITOR** or **ADMIN** | Same layout; plain **USER** is redirected to `/`. |
| Admin **API** routes (`/api/admin/*`) | `requireAdminOrApiKey` in `src/lib/require-admin.ts` — session **or** valid API key. |

## Secrets

| Item | Notes |
|------|--------|
| `AUTH_SECRET`, `CMS_API_KEY`, `DATABASE_URL` | Server-only; never expose in client bundles or public repos. |
| Bootstrap password | Rotate default; use strong values in production. |

## On-demand revalidation

- **Not implemented** (see `docs/SPRINTS.md`). If added later, protect **`POST /api/revalidate`** with a secret header and do not ship the secret to the browser.

## API surface

| Area | Notes |
|------|--------|
| Public `GET /api/reviews` | Published reviews only; query params validated with Zod. |
| `GET /api/reviews/[slug]` | Published only; 404 otherwise. |

## Dependency updates

- Run `npm audit` before releases; apply patches for known vulnerabilities in dependencies.

*Last updated with Sprint 8.*
