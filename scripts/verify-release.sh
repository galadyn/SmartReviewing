#!/usr/bin/env bash
# Run DB (Docker), migrate, seed, and Playwright E2E. Requires Docker Desktop running.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

if ! docker info >/dev/null 2>&1; then
  echo "Docker is not running. Start Docker Desktop, then run this script again."
  exit 1
fi

echo "Starting PostgreSQL..."
docker compose up -d
echo "Waiting for Postgres..."
until docker compose exec -T db pg_isready -U dev -d smartreviewing >/dev/null 2>&1; do
  sleep 0.5
done

export DATABASE_URL="${DATABASE_URL:-postgresql://dev:devpass@127.0.0.1:5433/smartreviewing?schema=public}"
export AUTH_SECRET="${AUTH_SECRET:-verify-release-local-only-secret-min-32-chars!!}"
export AUTH_TRUST_HOST="${AUTH_TRUST_HOST:-true}"
export AUTH_URL="${AUTH_URL:-http://127.0.0.1:3000}"
export CMS_API_KEY="${CMS_API_KEY:-verify-release-cms-key-local-only}"
export ADMIN_BOOTSTRAP_EMAIL="${ADMIN_BOOTSTRAP_EMAIL:-admin@example.com}"
export ADMIN_BOOTSTRAP_PASSWORD="${ADMIN_BOOTSTRAP_PASSWORD:-VerifyRelease123!}"

# If you already have a `.env`, Next may merge it; for a clean verify run, temporarily rename it:
#   mv .env .env.bak && ./scripts/verify-release.sh && mv .env.bak .env

echo "Applying schema..."
npx prisma db push
echo "Seeding..."
npm run db:seed
echo "Installing Playwright browser (if needed)..."
npx playwright install chromium
echo "Running E2E..."
npm run test:e2e

echo "Done. To stop Postgres: docker compose down"
