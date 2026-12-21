import { deleteExperience, getExperience, updateExperience } from "@/lib/server/experiences";
import { adminRoute, body, idParam, noContent, ok, type IdCtx } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { deletePhotoFile } from "@/lib/server/photos";
import { experienceIn } from "@/lib/server/schemas";

export const GET = adminRoute<IdCtx>(async (_req, ctx) => ok(await getExperience(await idParam(ctx))));

export const PUT = adminRoute<IdCtx>(async (req, ctx) => {
  const e = await updateExperience(await idParam(ctx), await body(req, experienceIn));
  refreshCatalog();
  return ok(e);
});

export const DELETE = adminRoute<IdCtx>(async (_req, ctx) => {
  const files = await deleteExperience(await idParam(ctx));
  await Promise.all(files.map(deletePhotoFile));
  refreshCatalog();
  return noContent();
});
