# ADR 0001: Payload CMS as headless CMS

## Status

**Accepted** — 2026-04-06 — **Superseded for implementation** by [`0002-stack-prisma-custom-admin.md`](./0002-stack-prisma-custom-admin.md) (repo ships Prisma + custom admin, not Payload). Kept for decision history.

## Context

SmartReviewing needs an open-source, self-hostable CMS where:

- The owner creates, edits, and publishes reviews manually (draft → published).
- The Next.js app reads published content with strong TypeScript typing.
- The team can customize behavior via APIs, hooks, and access control in code.

## Decision

Use **[Payload CMS](https://payloadcms.com/)** embedded in the Next.js application (official Payload + Next.js integration).

## Consequences

**Positive**

- Collections, fields, and hooks are defined in TypeScript alongside the app.
- **Local API** and REST/GraphQL available; fine-grained **access control** for drafts vs published.
- Admin UI at a dedicated route (typically `/admin`) without a separate CMS codebase.
- Aligns with the stack (Next.js App Router, TypeScript, Tailwind).

**Negative / trade-offs**

- Requires a database (e.g. PostgreSQL in production; SQLite acceptable for local dev depending on Payload version constraints).
- Team must follow Payload upgrade guides when bumping major versions.
- Hosting must run Node for Payload + Next (e.g. Vercel with compatible plan, or Node server elsewhere).

## Alternatives considered

- **Directus** — Strong admin and API; rejected in favor of code-first Payload + single-repo DX for this team.
- **Strapi** — Mature ecosystem; rejected due to preference for deeper API customization in TypeScript and tighter Next integration.

## References

- [Payload documentation](https://payloadcms.com/docs)
- Project sprint plan: `docs/SPRINTS.md`
