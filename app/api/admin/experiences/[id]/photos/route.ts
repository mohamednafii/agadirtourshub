import { adminRoute, HttpError, idParam, ok, type IdCtx } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { uploadPhoto } from "@/lib/server/photos";

export const POST = adminRoute<IdCtx>(async (req, ctx) => {
  // Refuse huge requests before reading them (10 MB photo + form fields).
  if (Number(req.headers.get("content-length") ?? 0) > 11 * 1024 * 1024) throw new HttpError(422, "Photo is larger than 10 MB");
  const id = await idParam(ctx);
  const form = await req.formData().catch(() => {
    throw new HttpError(400, "Invalid upload");
  });
  const photo = await uploadPhoto(id, form);
  refreshCatalog();
  return ok(photo, 201);
});
