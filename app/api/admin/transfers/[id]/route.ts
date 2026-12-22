import { adminHandler } from "@/lib/server/auth";
import { execute, queryOne } from "@/lib/server/db";
import { conflictError, refreshCatalog } from "@/lib/server/experiences";
import { HttpError, json, noContent, parseId, readJson } from "@/lib/server/http";
import { TransferIn } from "@/lib/server/schemas";
import { transferOut, type TransferRow } from "@/lib/server/serialize";

type P = { id: string };

async function getTransfer(id: number): Promise<TransferRow> {
  const t = await queryOne<TransferRow>("SELECT * FROM transfer_routes WHERE id = ?", [id]);
  if (!t) throw new HttpError(404, "Transfer route not found");
  return t;
}

export const PUT = adminHandler<P>(async (request, { id }) => {
  const transferId = parseId(id);
  const body = await readJson(request, TransferIn);
  await getTransfer(transferId);
  try {
    await execute("UPDATE transfer_routes SET ? WHERE id = ?", [body, transferId]);
  } catch (err) {
    throw conflictError(err, "transfer route");
  }
  refreshCatalog();
  return json(transferOut(await getTransfer(transferId)));
});

export const DELETE = adminHandler<P>(async (_request, { id }) => {
  const t = await getTransfer(parseId(id));
  await execute("DELETE FROM transfer_routes WHERE id = ?", [t.id]);
  refreshCatalog();
  return noContent();
});
