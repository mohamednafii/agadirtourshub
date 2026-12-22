/**
 * Future SEO landing pages. Each route is registered here with a `published`
 * flag; the sitemap and internal links only use published routes, so the
 * homepage never links to pages that don't exist yet.
 */

import { destinations } from "@/data/destinations";
import { experienceHref, type Catalog } from "@/lib/catalog";

export interface AppRoute {
  path: string;
  published: boolean;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
}

export const routes: AppRoute[] = [
  { path: "/", published: true, priority: 1, changeFrequency: "weekly" },
  ...destinations.map((d) => ({ path: `/destinations/${d.slug}`, published: false, priority: 0.7, changeFrequency: "monthly" as const })),
  { path: "/contact", published: true, priority: 0.5, changeFrequency: "yearly" },
  { path: "/credits", published: true, priority: 0.1, changeFrequency: "yearly" },
  { path: "/privacy", published: false, priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", published: false, priority: 0.2, changeFrequency: "yearly" },
  { path: "/account/bookings", published: false, priority: 0, changeFrequency: "yearly" },
];

export const publishedRoutes = routes.filter((r) => r.published);

/** Published static pages, and one page per trip and per listed transfer route. */
export function sitemapRoutes(catalog: Catalog): AppRoute[] {
  const paths = [...[...catalog.excursions, ...catalog.activities].map(experienceHref), ...catalog.transfers.map((t) => `/transfers/${t.slug}`)];
  return [...publishedRoutes, ...paths.map((path) => ({ path, published: true, priority: 0.8, changeFrequency: "monthly" as const }))];
}

/** Returns the path only if the page is live, otherwise null. */
export function liveHref(path: string): string | null {
  return routes.find((r) => r.path === path)?.published ? path : null;
}
