import { cacheLife, cacheTag } from "next/cache";
import { withPages } from "@/data/activity-pages";
import type { Locale } from "@/config/i18n";
import { locations, regions } from "@/data/locations";
import { withEditorialPhotos } from "@/data/photos";
import { env } from "@/lib/server/env";
import { loadPublicCatalog } from "@/lib/server/experiences";
import { staticCatalog, type Catalog, type TripCatalog } from "./index";
import { localizeCatalog } from "./localize";
import { withStopKinds } from "./stops";

/** The built-in page texts and photos fill whatever the business has not provided yet. */
const complete = (catalog: TripCatalog): Catalog => ({ ...withEditorialPhotos(withStopKinds(withPages(catalog))), regions, locations });

/** The published catalogue, in the language of the page. */
export async function getCatalog(locale: Locale): Promise<Catalog> {
  return localizeCatalog(await loadCatalog(), locale);
}

/**
 * The catalogue as written in the admin, read from the MySQL database, cached and tagged
 * "catalog". Every admin edit drops this cache (refreshCatalog), and it also
 * expires on its own after a minute as a safety net.
 *
 * Without database settings (DB_NAME / DB_USER) the built-in content from
 * /data is shown; if the database cannot be reached, the same content is
 * shown and the database is tried again a minute later, so the site never
 * goes blank.
 */
async function loadCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("catalog");

  if (!env.dbConfigured) {
    cacheLife("max");
    return complete(staticCatalog);
  }

  try {
    const catalog = await loadPublicCatalog();
    cacheLife("minutes");
    return complete(catalog);
  } catch (err) {
    console.error(`[catalog] database unreachable (${(err as Error).message}); showing the built-in content.`);
    cacheLife("minutes");
    return complete(staticCatalog);
  }
}
