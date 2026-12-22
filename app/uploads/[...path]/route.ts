import { readFile } from "node:fs/promises";
import { connection, type NextRequest } from "next/server";
import { resolveUpload } from "@/lib/server/storage";

/**
 * Serves photos uploaded from the admin (UPLOAD_DIR/experiences/*.webp).
 * File names are random and never reused, so browsers may cache them forever.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/uploads/[...path]">) {
  await connection();
  const file = resolveUpload((await ctx.params).path);
  if (!file) return new Response("Not found", { status: 404 });
  try {
    const data = await readFile(file);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
