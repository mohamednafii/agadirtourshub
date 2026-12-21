import { setExperienceStatus } from "@/lib/server/experiences";
import { adminRoute, body, idParam, ok, type IdCtx } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { statusIn } from "@/lib/server/schemas";

export const PATCH = adminRoute<IdCtx>(async (req, ctx) => {
  const e = await setExperienceStatus(await idParam(ctx), (await body(req, statusIn)).status);
  refreshCatalog();
  return ok(e);
});
