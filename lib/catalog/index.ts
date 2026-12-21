/**
 * The catalogue: excursions, activities and transfer routes.
 *
 * Source of truth is the admin database, served by the FastAPI backend
 * (GET /api/public/catalog). `staticCatalog` — the content that shipped in
 * /data — is only used when API_URL is not set (local dev without the API)
 * or the API cannot be reached, so the site never goes blank.
 *
 * Server code reads it with getCatalog() (lib/catalog/server.ts); client
 * components with useCatalog() (components/catalog/CatalogProvider.tsx).
 */

import { activities, excursions } from "@/data/experiences";
import { popularTransfers } from "@/data/transfers";
import type { DetailedExperience, Experience, Transfer } from "@/types/catalog";

export interface Catalog {
  excursions: Experience[];
  activities: Experience[];
  transfers: Transfer[];
}

export const staticCatalog: Catalog = { excursions, activities, transfers: popularTransfers };

export function getExperience(catalog: Catalog, id: string): Experience | undefined {
  return catalog.excursions.find((e) => e.id === id) ?? catalog.activities.find((e) => e.id === id);
}

export function getExcursionPage(catalog: Catalog, slug: string): DetailedExperience | undefined {
  const e = catalog.excursions.find((x) => x.slug === slug);
  return e?.details ? { ...e, details: e.details } : undefined;
}

/** The experience's own page, if it has one. */
export function experienceHref(e: Experience): string | null {
  return e.type === "excursion" && e.details ? `/excursions/${e.slug}` : null;
}

const AGADIR_AREA = new Set(["agadir-centre", "agadir-bay", "agadir-marina"]);
const normaliseArea = (id: string) => (AGADIR_AREA.has(id) ? "agadir-area" : id);

/** Indicative "from" price for a route in either direction, if it is a listed route. */
export function findIndicativeTransfer(catalog: Catalog, fromId: string, toId: string): Transfer | undefined {
  const a = normaliseArea(fromId);
  const b = normaliseArea(toId);
  return catalog.transfers.find((t) => {
    const x = normaliseArea(t.fromLocationId);
    const y = normaliseArea(t.toLocationId);
    return (x === a && y === b) || (x === b && y === a);
  });
}
