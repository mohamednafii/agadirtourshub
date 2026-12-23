import { photos } from "@/data/photos";
import type { Catalog } from "@/lib/catalog";
import type { ServerI18n } from "@/lib/i18n/dictionaries";
import type { Values } from "@/lib/i18n";
import type { ImageAsset } from "@/types/catalog";

/** The three listing pages, and the photo that leads to each of them. */
export type HubId = "excursions" | "activities" | "transfers";

export const HUBS: { id: HubId; path: string; photo: ImageAsset }[] = [
  { id: "excursions", path: "/excursions", photo: photos.port },
  { id: "activities", path: "/activities", photo: photos.horses },
  { id: "transfers", path: "/transfers", photo: photos.peugeot },
];

export interface Question {
  id: string;
  question: string;
  answer: string;
}

/**
 * Questions of a listing page, completed with the distances and prices of the
 * catalogue. A question whose route or price is not there (any more) is left out.
 */
export function hubQuestions({ t, fill, money, minutes }: ServerI18n, hub: HubId, { activities, transfers }: Catalog): Question[] {
  const route = (id: string, priced = false): Values | null => {
    const r = transfers.find((x) => x.id === id);
    if (!r?.distanceKm || !r.duration.minMinutes) return null;
    if (priced && !(r.pricing.amount > 0 && r.pricing.basis === "per_vehicle")) return null;
    return { km: r.distanceKm, time: minutes(r.duration.minMinutes), price: money(r.pricing.amount, r.pricing.currency) };
  };
  const prices = activities.flatMap((a) => {
    if (!a.pricing) return [];
    const price = money(a.pricing.amount, a.pricing.currency);
    return a.pricing.qualifier === "from" ? fill(t.server.hubs.priceFrom, { title: a.title, price }) : `${a.title} ${price}`;
  });

  const values: Record<HubId, Record<string, Values | null>> = {
    excursions: { essaouira: route("agadir-essaouira"), marrakech: route("agadir-marrakech") },
    activities: { price: prices.length ? { prices: prices.join(" · ") } : null },
    transfers: { taghazout: route("aga-taghazout", true), agadir: route("aga-agadir", true), train: route("agadir-marrakech", true) },
  };

  return Object.entries(t.server.hubs[hub].faq).flatMap(([id, { q, a }]) => {
    const known = values[hub][id];
    return known === null ? [] : { id, question: q, answer: known ? fill(a, known) : a };
  });
}
