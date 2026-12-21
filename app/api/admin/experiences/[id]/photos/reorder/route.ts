import { adminRoute, body, idParam, ok, type IdCtx } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { reorderPhotos } from "@/lib/server/photos";
import { reorderIn } from "@/lib/server/schemas";

export const POST = adminRoute<IdCtx>(async (req, ctx) => {
  const photos = await reorderPhotos(await idParam(ctx), (await body(req, reorderIn)).photo_ids);
  refreshCatalog();
  return ok(photos);
});
