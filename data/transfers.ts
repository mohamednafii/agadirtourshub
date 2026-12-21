import type { Transfer } from "@/types/catalog";

/**
 * Popular transfer routes — DEMONSTRATION DATA.
 *
 * Prices come from the client brief and are displayed as "from" prices per
 * vehicle (Standard). The backend will be the authoritative source for
 * prices and availability. Distances/durations are road estimates.
 */
export const popularTransfers: Transfer[] = [
  {
    id: "aga-agadir",
    fromLocationId: "aga-airport",
    toLocationId: "agadir-bay",
    fromLabel: "Agadir Airport",
    toLabel: "Agadir City",
    distanceKm: 28,
    duration: { minMinutes: 35 },
    vehicles: ["ford-tourneo-custom", "peugeot-traveller"],
    pricing: { amount: 250, currency: "MAD", basis: "per_vehicle", qualifier: "from", confirmed: false },
    kind: "airport",
    slug: "agadir-airport-to-agadir",
  },
  {
    id: "aga-taghazout",
    fromLocationId: "aga-airport",
    toLocationId: "taghazout",
    fromLabel: "Agadir Airport",
    toLabel: "Taghazout",
    distanceKm: 45,
    duration: { minMinutes: 50 },
    vehicles: ["ford-tourneo-custom", "peugeot-traveller"],
    pricing: { amount: 300, currency: "MAD", basis: "per_vehicle", qualifier: "from", confirmed: false },
    kind: "airport",
    slug: "agadir-airport-to-taghazout",
  },
  {
    id: "agadir-essaouira",
    fromLocationId: "agadir-centre",
    toLocationId: "essaouira",
    fromLabel: "Agadir",
    toLabel: "Essaouira",
    distanceKm: 175,
    duration: { minMinutes: 165 },
    vehicles: ["ford-tourneo-custom", "peugeot-traveller"],
    pricing: { amount: 600, currency: "MAD", basis: "per_vehicle", qualifier: "from", confirmed: false },
    kind: "intercity",
    slug: "agadir-to-essaouira",
  },
  {
    id: "agadir-marrakech",
    fromLocationId: "agadir-centre",
    toLocationId: "marrakech-city",
    fromLabel: "Agadir",
    toLabel: "Marrakech",
    distanceKm: 250,
    duration: { minMinutes: 195 },
    vehicles: ["ford-tourneo-custom", "peugeot-traveller"],
    pricing: { amount: 900, currency: "MAD", basis: "per_vehicle", qualifier: "from", confirmed: false },
    kind: "intercity",
    slug: "agadir-to-marrakech",
  },
];

/** Indicative "from" price for a route in either direction, if it is a listed popular route. */
export function findIndicativeTransfer(fromId: string, toId: string): Transfer | undefined {
  const agadirArea = new Set(["agadir-centre", "agadir-bay", "agadir-marina"]);
  const norm = (id: string) => (agadirArea.has(id) ? "agadir-area" : id);
  const a = norm(fromId);
  const b = norm(toId);
  return popularTransfers.find((t) => {
    const x = norm(t.fromLocationId);
    const y = norm(t.toLocationId);
    return (x === a && y === b) || (x === b && y === a);
  });
}
