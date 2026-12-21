import { one } from "@/lib/server/db";
import { ok, route } from "@/lib/server/http";

/** Checks that the site can reach the MySQL database. */
export const GET = route(async () => {
  try {
    await one("SELECT 1 AS up");
    return ok({ ok: true, database: "connected" });
  } catch (e) {
    console.error("[health]", (e as { code?: string }).code ?? "", (e as Error).message);
    return ok({ ok: false, database: "unreachable" }, 503);
  }
});
