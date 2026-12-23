/**
 * The catalogue: excursions, activities and transfer routes.
 *
 * Source of truth is the admin's MySQL database (lib/server/experiences.ts).
 * `staticCatalog` — the content that shipped in /data — is only used when
 * the database is not configured or cannot be reached, so the site never
 * goes blank.
 *
 * Server code reads it with getCatalog(locale) (lib/catalog/server.ts); client
 * components with useCatalog() (components/catalog/CatalogProvider.tsx).
 */

import { activities, excursions } from "@/data/experiences";
import { popularTransfers } from "@/data/transfers";
import type { DetailedExperience, Experience, ExperienceType, Location, Region, Transfer } from "@/types/catalog";

/** What the admin manages. */
export interface TripCatalog {
  excursions: Experience[];
  activities: Experience[];
  transfers: Transfer[];
}

/** The same, plus the places we serve: everything a page shows, in its language. */
export interface Catalog extends TripCatalog {
  regions: Region[];
  locations: Location[];
}

/** What menus and search need in the browser. The plan of each trip stays on the server: it is on every page otherwise. */
export function clientCatalog(catalog: Catalog): Catalog {
  const card = (e: Experience): Experience => ({ ...e, details: undefined, updatedAt: undefined });
  return { ...catalog, excursions: catalog.excursions.map(card), activities: catalog.activities.map(card) };
}

export const staticCatalog: TripCatalog = { excursions, activities, transfers: popularTransfers };

export function getExperience(catalog: TripCatalog, id: string): Experience | undefined {
  return catalog.excursions.find((e) => e.id === id) ?? catalog.activities.find((e) => e.id === id);
}

/** The content of an /excursions/[slug] or /activities/[slug] page. */
export function getExperiencePage(catalog: TripCatalog, type: ExperienceType, slug: string): DetailedExperience | undefined {
  const e = catalog[type === "excursion" ? "excursions" : "activities"].find((x) => x.slug === slug);
  return e?.details ? { ...e, details: e.details } : undefined;
}

/** Address without the language prefix: pass it to `href` (lib/i18n) before linking to it. */
export function experienceHref(e: Pick<Experience, "type" | "slug">): string {
  return `/${e.type === "excursion" ? "excursions" : "activities"}/${e.slug}`;
}

const AGADIR_AREA = new Set(["agadir-centre", "agadir-bay", "agadir-marina"]);
const normaliseArea = (id: string) => (AGADIR_AREA.has(id) ? "agadir-area" : id);

/** Indicative "from" price for a route in either direction, if it is a listed route. */
export function findIndicativeTransfer(catalog: TripCatalog, fromId: string, toId: string): Transfer | undefined {
  const a = normaliseArea(fromId);
  const b = normaliseArea(toId);
  return catalog.transfers.find((t) => {
    const x = normaliseArea(t.fromLocationId);
    const y = normaliseArea(t.toLocationId);
    return (x === a && y === b) || (x === b && y === a);
  });
}
