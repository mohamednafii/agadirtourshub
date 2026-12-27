/**
 * Every page of the website. Pages that do not exist yet are registered with
 * `published: false`: the sitemap and the menus leave them out.
 */

import { siteConfig } from "@/config/site";
import { destinations } from "@/data/destinations";
import { transferPhoto } from "@/data/photos";
import { experienceHref, type Catalog } from "@/lib/catalog";
import { HUBS } from "@/lib/hubs";
import type { Experience, ImageAsset } from "@/types/catalog";

export interface AppRoute {
  path: string;
  published: boolean;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
}

export const routes: AppRoute[] = [
  { path: "/", published: true, priority: 1, changeFrequency: "weekly" },
  ...HUBS.map((h) => ({ path: h.path, published: true, priority: 0.9, changeFrequency: "weekly" as const })),
  ...destinations.map((d) => ({ path: `/destinations/${d.slug}`, published: false, priority: 0.7, changeFrequency: "monthly" as const })),
  { path: "/contact", published: true, priority: 0.5, changeFrequency: "yearly" },
  { path: "/cancellation-policy", published: true, priority: 0.3, changeFrequency: "yearly" },
  { path: "/credits", published: true, priority: 0.1, changeFrequency: "yearly" },
  { path: "/privacy", published: false, priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", published: false, priority: 0.2, changeFrequency: "yearly" },
  { path: "/account/bookings", published: false, priority: 0, changeFrequency: "yearly" },
];

export const publishedRoutes = routes.filter((r) => r.published);

export interface SitemapRoute extends AppRoute {
  /** Day of the last change, "2026-12-23". */
  lastModified: string;
  /** The photos of the page, for Google Images. */
  images: string[];
}

const latest = (...days: (string | undefined)[]) => days.filter((d): d is string => Boolean(d)).sort().at(-1)!;
const sources = (images: (ImageAsset | null | undefined)[]) => [...new Set(images.flatMap((i) => (i ? [i.src] : [])))];
const tripImages = ({ image, details }: Experience) => sources([image, ...(details?.heroSides ?? []), ...(details?.itinerary.map((s) => s.image) ?? []), ...(details?.films?.films ?? []), ...(details?.gallery.map((g) => g.image) ?? [])]);

/** Published static pages, and one page per trip and per listed transfer route. */
export function sitemapRoutes({ excursions, activities, transfers }: Catalog): SitemapRoute[] {
  const { contentUpdated } = siteConfig;
  const trips = [...excursions, ...activities];
  const routePhotos = sources(transfers.map((t) => transferPhoto(t.toLocationId)));
  // Pages that list the catalogue change with it.
  const lists: Record<string, { items: { updatedAt?: string }[]; images: string[] }> = {
    "/": { items: [...trips, ...transfers], images: sources(trips.map((e) => e.image)) },
    "/excursions": { items: excursions, images: sources(excursions.map((e) => e.image)) },
    "/activities": { items: activities, images: sources(activities.map((e) => e.image)) },
    "/transfers": { items: transfers, images: routePhotos },
  };
  const page = { published: true, priority: 0.8, changeFrequency: "monthly" as const };
  return [
    ...publishedRoutes.map((r) => ({ ...r, lastModified: latest(contentUpdated, ...(lists[r.path]?.items.map((x) => x.updatedAt) ?? [])), images: lists[r.path]?.images ?? [] })),
    ...trips.map((e) => ({ ...page, path: experienceHref(e), lastModified: latest(contentUpdated, e.updatedAt), images: tripImages(e) })),
    ...transfers.map((t) => ({ ...page, path: `/transfers/${t.slug}`, lastModified: latest(contentUpdated, t.updatedAt), images: sources([transferPhoto(t.toLocationId)]) })),
  ];
}

/** Returns the path only if the page is live, otherwise null. */
export function liveHref(path: string): string | null {
  return routes.find((r) => r.path === path)?.published ? path : null;
}
