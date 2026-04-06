/** Canonical site origin for metadata, sitemap, and robots. Prefer `AUTH_URL` (Auth.js v5). */
export function getSiteUrl(): string {
  return process.env.AUTH_URL ?? process.env.NEXTAUTH_URL ?? "http://localhost:3000";
}
