import type { ClientDictionary } from "@/i18n/types";
import { experienceHref, type Catalog } from "@/lib/catalog";
import type { Experience, ImageAsset } from "@/types/catalog";

export interface NavLinkItem {
  id: string;
  label: string;
  image: ImageAsset | null;
  /** Without the language prefix. */
  href: string;
}

export interface NavMenu {
  id: string;
  label: string;
  items: NavLinkItem[];
}

const item = (e: Experience): NavLinkItem => ({ id: e.id, label: e.title, image: e.image, href: experienceHref(e) });

/** Menus built from the catalogue, so admin edits show in the navigation. */
export function buildMainMenus({ excursions, activities }: Catalog, nav: ClientDictionary["nav"]): NavMenu[] {
  return [
    { id: "excursions", label: nav.excursions, items: excursions.map(item) },
    { id: "activities", label: nav.activities, items: activities.map(item) },
  ];
}

export const simpleLinks = [
  { href: "/#transfers", label: "transfers" },
  { href: "/contact", label: "contact" },
] as const;
