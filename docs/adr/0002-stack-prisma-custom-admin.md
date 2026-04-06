# ADR 0002: In-app CMS (Prisma + NextAuth) instead of Payload

## Status

**Accepted** — documents the **implemented** stack (supersedes delivery assumptions in ADR 0001 for Payload-only planning).

## Context

ADR 0001 selected Payload CMS. The repository as implemented uses **no Payload dependency**: content and auth live in **PostgreSQL via Prisma**, with a **custom Next.js admin** (`/admin`) and **NextAuth** for sign-in.

## Decision

Treat the **as-built** authoring surface as the product CMS: editors use `/admin` with role-gated access; visitors consume **published** reviews via JSON routes and (once built) public pages.

Re-introducing Payload would be a **migration project**, not a small patch. Planning and sprints should reference **Prisma + admin** unless the team explicitly reopens ADR 0001.

## Consequences

- **Docs and sprints** must align with Prisma models (`Review`, `Category`, `ReviewStatus`) and `src/app/api/**`, not `payload.config.ts`.
- **On-demand revalidation** (if needed) hooks from **admin API routes** after create/update/delete, not Payload hooks.
- **Search** is implemented at `GET /api/reviews` with query params (`q`, `page`, `categorySlug`) against Prisma.

## References

- `prisma/schema.prisma`
- `docs/SPRINTS.md` — revised roadmap
