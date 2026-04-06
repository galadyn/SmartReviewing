import { randomBytes } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import { NextRequest, NextResponse } from "next/server";
import path from "path";

import { jsonError } from "@/lib/api-errors";
import { requireAdminOrApiKey } from "@/lib/require-admin";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function extFromMime(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/gif") return "gif";
  return "bin";
}

/**
 * Admin: upload an image for reviews (multipart field `file`).
 * Files are stored under `public/uploads/reviews/` and served statically.
 */
export async function POST(request: NextRequest) {
  const gate = await requireAdminOrApiKey(request);
  if (!gate.ok) return gate.response;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("Expected multipart form data", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return jsonError('Missing file field "file"', 400);
  }
  if (file.size > MAX_BYTES) {
    return jsonError("File too large (max 5MB)", 413);
  }
  if (!ALLOWED.has(file.type)) {
    return jsonError("Only JPEG, PNG, WebP, or GIF images are allowed", 415);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = extFromMime(file.type);
  const filename = `${randomBytes(16).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "public", "uploads", "reviews");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);

  const url = `/uploads/reviews/${filename}`;
  return NextResponse.json({ data: { url } });
}
