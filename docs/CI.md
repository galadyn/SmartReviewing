# Continuous integration

The workflow **`.github/workflows/ci.yml`** runs on every push and pull request to `main` / `master`:

1. `npm ci`
2. `prisma generate` + `db push` against a **PostgreSQL 16** service
3. `npm run db:seed`
4. `npm run build`
5. Playwright **Chromium** + `npm run test:e2e`

No Docker is required on your machine for GitHub; CI uses the Postgres **service container**.

Locally, use **`npm run verify:release`** when **Docker Desktop** is running, or configure `.env` and run `db:seed` + `test:e2e` yourself.
