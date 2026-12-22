import { loadPublicCatalog } from "@/lib/server/experiences";
import { handler, json } from "@/lib/server/http";

/** Published excursions, activities and transfer routes, in the website's own format. */
export const GET = handler(async () => json(await loadPublicCatalog()));
