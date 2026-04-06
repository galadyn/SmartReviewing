import { NextRequest, NextResponse } from "next/server";

import { jsonError, jsonZodError } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { requireAdminOrApiKey } from "@/lib/require-admin";
import { createCategorySchema } from "@/lib/validations/category";

export async function POST(request: NextRequest) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = createCategorySchema.safeParse(body);
  if (!parsed.success) return jsonZodError(parsed.error);

  try {
    const category = await prisma.category.create({ data: parsed.data });
    return NextResponse.json({ data: category }, { status: 201 });
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2002") {
      return jsonError("Slug already exists", 409);
    }
    throw e;
  }
}
