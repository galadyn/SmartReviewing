# CMS setup: manage reviews without code

This project ships a **built-in CMS** (Next.js App Router + Prisma + Auth.js) so the site owner can log in, write reviews in a **TipTap** rich-text editor, upload images, and set **Draft / Published / Archived** status. No separate Strapi/Payload server is required for day-to-day editing.

**Editor-focused guide:** [`docs/OWNER_RUNBOOK.md`](./docs/OWNER_RUNBOOK.md) (roles, draft → publish, media).

---

## 1. Built-in CMS (implemented in this repo)

### What you get

- **Dashboard** at `/admin` — list all reviews, jump to edit, create new.
- **Rich text** — TipTap (headings, lists, bold/italic, links, inline images).
- **Media** — uploads go to `public/uploads/reviews/` and are served as static files (see production notes below).
- **Status** — `DRAFT` (not on public API), `PUBLISHED` (listed by `/api/reviews`), `ARCHIVED`.
- **Auth** — email/password via Auth.js Credentials provider `bootstrap` (env-driven). OAuth (GitHub/Google) remains optional in `src/auth.ts`.

### Prerequisites

- Node.js 20+
- PostgreSQL (recommended) — `DATABASE_URL` in `.env`
- Copy `.env.example` → `.env` and set at least:

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | Random secret (`openssl rand -base64 32`) |
| `AUTH_URL` | Public URL (Auth.js v5), e.g. `http://localhost:3000` — `NEXTAUTH_URL` is also accepted |
| `ADMIN_BOOTSTRAP_EMAIL` | Admin login email |
| `ADMIN_BOOTSTRAP_PASSWORD` | Admin login password |
| `CMS_API_KEY` | Optional: server-to-server API key for `/api/admin/*` |

### Install and database

```bash
npm install
npx prisma migrate dev   # or: npm run db:push
npm run db:seed          # creates a default "General" category
npm run dev
```

Open `http://localhost:3000/admin` → you will be redirected to **Sign in**. Use `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD`. The first login creates/promotes the user to **ADMIN**.

### Owner workflow (no code)

1. **Sign in** at `/auth/signin`.
2. **Dashboard** — `/admin` lists reviews; use **New review** or **Edit**.
3. **Editor** — write the body, use the toolbar for structure and images (images upload through `/api/admin/upload`).
4. **Gallery** — optional extra images stored as structured JSON (in addition to inline HTML in the body).
5. **Status** — choose **Published** when ready; the API sets `publishedAt` automatically on first publish.
6. **Public API** — `GET /api/reviews` returns only **PUBLISHED** reviews.

### API for automation (optional)

Same admin routes used by the UI accept a session cookie **or** `Authorization: Bearer <CMS_API_KEY>` / `X-API-Key: <CMS_API_KEY>`. With an API key, `POST /api/admin/reviews` requires `authorId` in the JSON body.

---

## 2. Strapi (alternative headless CMS)

Use Strapi if you want a **separate** admin app and content API, with plugins and roles managed entirely inside Strapi.

**High-level steps:**

1. `npx create-strapi-app@latest strapi-cms` (choose PostgreSQL; enable TypeScript if offered).
2. In Strapi Admin, create a **Review** collection type with fields matching your product needs (title, slug, rating, body rich text, images/media, relation to Category, `draftAndPublish` enabled).
3. Configure **Public** / **Authenticated** permissions for the APIs you need; use API tokens for the Next.js app.
4. In Next.js, **either**:
   - fetch Strapi’s REST/GraphQL API from Server Components / Route Handlers and map to your UI, **or**
   - keep Prisma as a cache/sync target and sync from Strapi via webhooks (more moving parts).

**Trade-offs:** two deployables, content model duplication vs this repo’s Prisma schema, but maximum familiarity for editors who already use Strapi.

---

## 3. Payload CMS (TypeScript-first alternative)

Payload 3 can be **embedded** in a Next.js app and backed by MongoDB or Postgres.

**High-level steps:**

1. Follow Payload’s “Next.js integration” guide for your version (App Router).
2. Define a `Reviews` collection with an **richText** field (Lexical in Payload 3), upload collections for media, and `draft`/`published` via versions or a `status` field.
3. Map public pages to Payload data with local API or REST.

**Trade-offs:** excellent TypeScript DX and a first-class admin UI; requires migrating away from or duplicating the current Prisma `Review` model unless you treat Payload as the single source of truth.

---

## 4. Production notes (uploads & hosting)

- **Local uploads** (`public/uploads/`) work for single-server setups. **Serverless** platforms (e.g. Vercel) have a **read-only** filesystem — use **S3**, **Cloudflare R2**, **Vercel Blob**, or similar, and store returned URLs in `body` / `images` JSON instead of relying on on-disk `public/uploads/`.
- Set `NEXTAUTH_URL` / `AUTH_URL` to your production domain and use a strong `AUTH_SECRET`.
- Prefer **PostgreSQL** in production; run `prisma migrate deploy` in your release pipeline.

---

## 5. Troubleshooting

- **“No categories yet”** in the form — run `npm run db:seed` or insert a `Category` row (Prisma Studio: `npm run db:studio`).
- **TipTap / npm peer conflicts** — this repo pins TipTap v2.11.x packages to the same version; run a clean `npm install` if you change versions.
- **401/403 on admin API** — ensure the user’s role is `ADMIN` or `EDITOR` (`EDITOR` can be set in the database for additional staff).
