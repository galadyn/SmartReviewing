import { NextRequest, NextResponse } from "next/server";

import { jsonError, jsonZodError } from "@/lib/api-errors";
import { prisma } from "@/lib/prisma";
import { requireAdminOrApiKey } from "@/lib/require-admin";
import { updateCategorySchema } from "@/lib/validations/category";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Params) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid JSON", 400);
  }

  const parsed = updateCategorySchema.safeParse(body);
  if (!parsed.success) return jsonZodError(parsed.error);

  try {
    const category = await prisma.category.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ data: category });
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e) {
      const code = (e as { code: string }).code;
      if (code === "P2025") return jsonError("Not found", 404);
      if (code === "P2002") return jsonError("Slug already exists", 409);
    }
    throw e;
  }
}

export async function DELETE(request: NextRequest, context: Params) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  const { id } = await context.params;

  try {
    await prisma.category.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (e: unknown) {
    if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2025") {
      return jsonError("Not found", 404);
    }
    if (e && typeof e === "object" && "code" in e && (e as { code: string }).code === "P2003") {
      return jsonError("Category has reviews; reassign or delete them first", 409);
    }
    throw e;
  }
}
