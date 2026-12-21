import { createTransfer, listTransfers } from "@/lib/server/experiences";
import { adminRoute, body, ok } from "@/lib/server/http";
import { refreshCatalog } from "@/lib/server/notify";
import { transferIn } from "@/lib/server/schemas";

export const GET = adminRoute(async () => ok(await listTransfers()));
export const POST = adminRoute(async (req) => {
  const t = await createTransfer(await body(req, transferIn));
  refreshCatalog();
  return ok(t, 201);
});
