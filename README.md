# SmartReviewing

Next.js app for **published reviews** (public) and a **built-in CMS** at `/admin` (Prisma + Auth.js). Staff edit **draft / published / archived** reviews; visitors browse **Reviews** and use optional JSON APIs.

## Stack

- **Next.js 15** (App Router), **React 19**, **TypeScript**, **Tailwind CSS**
- **PostgreSQL** + **Prisma**
- **Auth.js** (NextAuth v5) — email/password bootstrap + optional OAuth

## Quick start

1. **Requirements:** Node.js 20+, PostgreSQL.

2. **Environment:** copy `.env.example` to `.env` and set at least:

   | Variable | Purpose |
   |----------|---------|
   | `DATABASE_URL` | PostgreSQL connection string |
   | `AUTH_SECRET` | Random secret (`openssl rand -base64 32`) |
   | `AUTH_URL` | Public URL, e.g. `http://localhost:3000` |
   | `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD` | First CMS login |

3. **Install and database:**

   ```bash
   npm install
   npx prisma migrate dev   # or: npm run db:push
   npm run db:seed
   npx playwright install chromium   # once, for E2E tests
   npm run dev
   ```

4. Open `http://localhost:3000` — **Browse reviews** for the public site, or **CMS dashboard** → sign in.

`db:seed` creates **categories**, **10 published** and **3 draft** reviews, and ties content to `ADMIN_BOOTSTRAP_EMAIL` when set (otherwise `demo@smartreviewing.local`).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and run |
| `npm run lint` | ESLint |
| `npm run db:generate` | Prisma client |
| `npm run db:push` | Push schema (dev) |
| `npm run db:migrate` | Migrations |
| `npm run db:seed` | Seed categories + demo reviews |
| `npm run db:studio` | Prisma Studio |
| `npm run test:e2e` | Playwright smoke tests (needs DB + `npx playwright install chromium`) |
| `npm run verify:release` | **One-shot:** Docker Postgres → `db push` → `db:seed` → `test:e2e` (needs **Docker Desktop running**) |

**CI:** Push to GitHub runs build + seed + E2E in Actions (see [`docs/CI.md`](./docs/CI.md)).

## Documentation

- **[CMS_SETUP.md](./CMS_SETUP.md)** — env, uploads, API keys, production notes.
- **[docs/OWNER_RUNBOOK.md](./docs/OWNER_RUNBOOK.md)** — roles, draft → publish, media (for editors).
- **[docs/SECURITY.md](./docs/SECURITY.md)** — release security checklist.
- **[docs/RELEASE_CHECKLIST.md](./docs/RELEASE_CHECKLIST.md)** — PM go/no-go.
- **[docs/SPRINTS.md](./docs/SPRINTS.md)** — sprint backlog.
- **[docs/CI.md](./docs/CI.md)** — GitHub Actions (build, seed, E2E).

## License

Private project (`package.json`).
