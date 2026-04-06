import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function jsonError(message: string, status: number, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status });
}

export function jsonZodError(error: ZodError) {
  return NextResponse.json(
    { error: "Validation failed", issues: error.flatten() },
    { status: 400 },
  );
}
