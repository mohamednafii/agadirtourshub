import { adminHandler } from "@/lib/server/auth";
import { execute, query, queryOne } from "@/lib/server/db";
import { conflictError, refreshCatalog } from "@/lib/server/experiences";
import { json, readJson } from "@/lib/server/http";
import { TransferIn } from "@/lib/server/schemas";
import { transferOut, type TransferRow } from "@/lib/server/serialize";

export const GET = adminHandler(async () => {
  const rows = await query<TransferRow>("SELECT * FROM transfer_routes ORDER BY sort_order, id");
  return json(rows.map(transferOut));
});

export const POST = adminHandler(async (request) => {
  const body = await readJson(request, TransferIn);
  let id: number;
  try {
    id = (await execute("INSERT INTO transfer_routes SET ?", [body])).insertId;
  } catch (err) {
    throw conflictError(err, "transfer route");
  }
  refreshCatalog();
  const t = await queryOne<TransferRow>("SELECT * FROM transfer_routes WHERE id = ?", [id]);
  return json(transferOut(t!), 201);
});
