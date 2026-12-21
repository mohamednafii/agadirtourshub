import type { PrefillRequest } from "@/components/booking/BookingSearchProvider";
import { destinations } from "./destinations";
import { experienceHref, type Catalog } from "@/lib/catalog";

/**
 * Navigation model. Items either pre-fill the homepage search or jump to a
 * homepage section. When individual landing pages ship (see lib/routes.ts),
 * add an `href` and the menus will render real links instead.
 */

export type NavAction =
  | { type: "prefill"; prefill: PrefillRequest }
  | { type: "anchor"; href: `#${string}` }
  | { type: "link"; href: string };

export interface NavLinkItem {
  id: string;
  label: string;
  description?: string;
  action: NavAction;
}

export interface NavMenu {
  id: string;
  label: string;
  /** Section the "See all" link points to. */
  sectionHref: `#${string}`;
  seeAllLabel: string;
  intro: string;
  items: NavLinkItem[];
}

/** Menus built from the catalogue, so admin edits show in the navigation. */
export function buildMainMenus({ excursions, activities, transfers }: Catalog): NavMenu[] {
  return [
  {
    id: "transfers",
    label: "Airport Transfers",
    sectionHref: "#transfers",
    seeAllLabel: "Popular transfers",
    intro: "Private, door-to-door transfers from Agadir Al Massira Airport and across the region.",
    items: transfers.map((t) => ({
      id: t.id,
      label: `${t.fromLabel} → ${t.toLabel}`,
      description: `From ${t.pricing.amount} MAD per vehicle`,
      action: { type: "prefill", prefill: { tab: "transfers", transfer: { pickupId: t.fromLocationId, dropoffId: t.toLocationId } } },
    })),
  },
  {
    id: "excursions",
    label: "Excursions",
    sectionHref: "#excursions",
    seeAllLabel: "All excursions",
    intro: "Day trips from Agadir to the mountains, the coast and Morocco’s great cities.",
    items: excursions.map((e) => {
      const href = experienceHref(e);
      return {
        id: e.id,
        label: e.title,
        description: e.location,
        action: href
          ? { type: "link", href }
          : { type: "prefill", prefill: { tab: "excursions", query: `exp:${e.id}` } },
      } satisfies NavLinkItem;
    }),
  },
  {
    id: "activities",
    label: "Activities",
    sectionHref: "#activities",
    seeAllLabel: "All activities",
    intro: "Outdoor adventures on the beaches and dunes around Agadir.",
    items: activities.map((e) => ({
      id: e.id,
      label: e.title,
      description: e.location,
      action: { type: "prefill", prefill: { tab: "activities", query: `exp:${e.id}` } },
    })),
  },
  {
    id: "destinations",
    label: "Destinations",
    sectionHref: "#destinations",
    seeAllLabel: "Explore destinations",
    intro: "Where to go from Agadir — from surf villages to imperial cities.",
    items: destinations.map((d) => ({
      id: d.id,
      label: d.name,
      description: d.kicker,
      action: { type: "prefill", prefill: { tab: "excursions", query: `dst:${d.id}` } },
    })),
  },
  ];
}

export const fleetLink: NavLinkItem = { id: "fleet", label: "Our Fleet", action: { type: "anchor", href: "#fleet" } };
