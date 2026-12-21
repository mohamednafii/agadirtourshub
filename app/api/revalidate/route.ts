import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";

/**
 * Called by the FastAPI backend after an admin edit, so the site shows the
 * change at the next visit. Protected by REVALIDATE_SECRET (same value in
 * the backend's .env).
 */
const ALLOWED_TAGS = new Set(["catalog"]);

function sameSecret(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(request: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !sameSecret(given, secret)) {
    return Response.json({ revalidated: false }, { status: 401 });
  }

  let tag = "catalog";
  try {
    const body = (await request.json()) as { tag?: unknown };
    if (typeof body.tag === "string") tag = body.tag;
  } catch {
    // no body: default tag
  }
  if (!ALLOWED_TAGS.has(tag)) return Response.json({ revalidated: false }, { status: 400 });

  // Expire now: the next visitor gets fresh data, not the old copy.
  revalidateTag(tag, { expire: 0 });
  return Response.json({ revalidated: true, tag });
}
