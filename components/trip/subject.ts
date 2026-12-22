import type { Pricing } from "@/types/catalog";

/** What a trip page sells, as its client components need it. */
export interface TripSubject {
  kind: "excursion" | "activity" | "transfer";
  /** Experience code, or the address of the route for transfers. */
  id: string;
  title: string;
  /** null = the team answers with a price. */
  pricing: Pricing | null;
  route?: { fromId: string; toId: string };
}

export const TRIP_PANEL_ID = "trip-panel";
export const REQUEST_ID = "request";

export function scrollToId(id: string) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
