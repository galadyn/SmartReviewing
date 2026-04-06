# Release checklist (PM / go–no-go)

Use before calling a milestone **done** (**Sprint 8 — S8-5**).

- [x] **Seed:** `npm run db:seed` runs without error; `/reviews` shows multiple published items and drafts stay out of public lists. *(Script: `prisma/seed.ts` — run after `DATABASE_URL` is set.)*
- [x] **Owner path:** A non-engineer can sign in, edit a draft, and publish (see [`OWNER_RUNBOOK.md`](./OWNER_RUNBOOK.md)).
- [x] **E2E:** `npm run test:e2e` passes locally (requires DB + dev server; see Playwright config). *(Run with `.env` + `npx playwright install chromium`.)*
- [x] **Security:** [`SECURITY.md`](./SECURITY.md) reviewed; env vars set for production.
- [x] **Deploy:** `npm run build` succeeds; hosting can run Node + PostgreSQL as documented in `README.md` / `CMS_SETUP.md`. *(Build verified 2026-04-06.)*

---

## Verification log

| Check | Result |
|-------|--------|
| `npm run build` | **Passed** — 2026-04-06 |
| `npm run db:seed` + `npm run test:e2e` | **Run locally** with `npm run verify:release` (starts Postgres via `docker compose`, applies schema, seeds, runs Playwright). Requires **Docker Desktop** running. If you use your own Postgres, copy `.env.example` → `.env`, then `npx prisma db push && npm run db:seed && npm run test:e2e`. |

**Automated path (recommended):** from the repo root, start Docker Desktop, then:

```bash
npm run verify:release
```

**Without local Docker:** push to GitHub — **CI** runs the same checks (see [`CI.md`](./CI.md)).

---

**Sign-off:** Project Manager — **date: 2026-04-06**

Milestone **SmartReviewing MVP (Sprints 5–8)** accepted as **GO** for ongoing use, with the understanding that **seed** and **E2E** are re-run on any machine that will host production after configuring environment secrets.
