import { query } from "@/lib/server/db";
import { handler, json } from "@/lib/server/http";

/** Checks that the site can reach the database. Open /api/health after deploying. */
export const GET = handler(
  async () => {
    try {
      await query("SELECT 1");
      return json({ ok: true, database: "connected" });
    } catch (err) {
      console.error("[health] database unreachable:", (err as Error).message);
      return json({ ok: false, database: "unreachable" }, 503);
    }
  },
  { noStore: true },
);
