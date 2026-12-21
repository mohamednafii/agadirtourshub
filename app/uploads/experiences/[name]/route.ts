import { route } from "@/lib/server/http";
import { readPhotoFile } from "@/lib/server/photos";

/** Serves the photos uploaded from the admin (UPLOAD_DIR). File names are random, so they never change. */
export const GET = route<{ params: Promise<{ name: string }> }>(async (_req, ctx) => {
  const data = await readPhotoFile((await ctx.params).name);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
});
