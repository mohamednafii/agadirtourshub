import { deleteTransfer, updateTransfer } from "@/lib/server/experiences";
import { adminRoute, body, idParam, noContent, ok, type IdCtx } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { transferIn } from "@/lib/server/schemas";

export const PUT = adminRoute<IdCtx>(async (req, ctx) => {
  const t = await updateTransfer(await idParam(ctx), await body(req, transferIn));
  refreshCatalog();
  return ok(t);
});
export const DELETE = adminRoute<IdCtx>(async (_req, ctx) => {
  await deleteTransfer(await idParam(ctx));
  refreshCatalog();
  return noContent();
});
