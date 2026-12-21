import { adminRoute, body, idParam, noContent, ok, type IdCtx } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { deletePhoto, updatePhoto } from "@/lib/server/photos";
import { photoUpdateIn } from "@/lib/server/schemas";

export const PATCH = adminRoute<IdCtx>(async (req, ctx) => {
  const photo = await updatePhoto(await idParam(ctx), await body(req, photoUpdateIn));
  refreshCatalog();
  return ok(photo);
});

/** ?keep_slot=false removes the slot too; by default only the photo is emptied. */
export const DELETE = adminRoute<IdCtx>(async (req, ctx) => {
  await deletePhoto(await idParam(ctx), req.nextUrl.searchParams.get("keep_slot") !== "false");
  refreshCatalog();
  return noContent();
});
