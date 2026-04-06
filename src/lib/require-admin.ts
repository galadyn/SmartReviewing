import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { auth } from "@/auth";

const CMS_HEADER = "x-api-key";
const AUTH_BEARER = "Bearer ";

/**
 * Allows CMS / automation if:
 * - Session user has EDITOR or ADMIN role, or
 * - `Authorization: Bearer <CMS_API_KEY>` or `X-API-Key: <CMS_API_KEY>` matches env.
 */
export async function requireAdminOrApiKey(request: NextRequest): Promise<
  | { ok: true; via: "session" | "apiKey"; userId?: string }
  | { ok: false; response: NextResponse }
> {
  const key = process.env.CMS_API_KEY;
  const authHeader = request.headers.get("authorization");
  const apiKeyHeader = request.headers.get(CMS_HEADER);

  if (key) {
    if (apiKeyHeader === key) {
      return { ok: true, via: "apiKey" };
    }
    if (authHeader?.startsWith(AUTH_BEARER) && authHeader.slice(AUTH_BEARER.length) === key) {
      return { ok: true, via: "apiKey" };
    }
  }

  const session = await auth();
  if (!session?.user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const role = session.user.role;
  if (role !== "EDITOR" && role !== "ADMIN") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { ok: true, via: "session", userId: session.user.id };
}
