import { adminRoute, body, idParam, noContent, ok, type IdCtx } from "@/lib/server/http";
import { deleteMessage, openMessage, updateMessage } from "@/lib/server/inbox";
import { messageUpdateIn } from "@/lib/server/schemas";

export const GET = adminRoute<IdCtx>(async (_req, ctx) => ok(await openMessage(await idParam(ctx))));
export const PATCH = adminRoute<IdCtx>(async (req, ctx) => ok(await updateMessage(await idParam(ctx), await body(req, messageUpdateIn))));
export const DELETE = adminRoute<IdCtx>(async (_req, ctx) => {
  await deleteMessage(await idParam(ctx));
  return noContent();
});
