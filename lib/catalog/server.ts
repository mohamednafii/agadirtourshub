import { cacheLife, cacheTag } from "next/cache";
import { dbConfig } from "@/lib/server/env";
import { loadCatalog } from "@/lib/server/experiences";
import { staticCatalog, type Catalog } from "./index";

/**
 * The published catalogue from the MySQL database, cached and tagged
 * "catalog". Every admin edit drops this cache (lib/server/notify.ts); it is
 * also re-checked every minute, for changes made directly in phpMyAdmin.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  if (!dbConfig()) return staticCatalog;
  try {
    return await loadCatalog();
  } catch (err) {
    console.error(`[catalog] database unreachable (${(err as Error).message}); showing the built-in content.`);
    return staticCatalog;
  }
}
