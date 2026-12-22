import type { Location, Region } from "@/types/catalog";

/**
 * Service area. Coordinates are approximate public geography, kept for the
 * future pricing/maps backend — the frontend does not compute prices.
 */

export const regions: Region[] = [
  { id: "agadir", name: "Agadir & airport" },
  { id: "taghazout-bay", name: "Taghazout Bay" },
  { id: "souss", name: "Souss inland" },
  { id: "south-coast", name: "South coast" },
  { id: "long-distance", name: "Essaouira & Marrakech" },
];

export const locations: Location[] = [
  // Agadir & airport
  { id: "aga-airport", name: "Agadir Al Massira Airport", shortName: "Agadir Airport", detail: "AGA", iata: "AGA", regionId: "agadir", kind: "airport", coordinates: { lat: 30.325, lng: -9.4131 } },
  { id: "agadir-centre", name: "Agadir city centre", regionId: "agadir", kind: "city", coordinates: { lat: 30.4202, lng: -9.5982 } },
  { id: "agadir-bay", name: "Agadir Bay hotels / Founty", shortName: "Agadir Bay hotels", detail: "Hotel zone", regionId: "agadir", kind: "area", coordinates: { lat: 30.396, lng: -9.596 } },
  { id: "agadir-marina", name: "Agadir Marina", regionId: "agadir", kind: "area", coordinates: { lat: 30.4285, lng: -9.6235 } },
  { id: "inezgane", name: "Inezgane", regionId: "agadir", kind: "city", coordinates: { lat: 30.3553, lng: -9.537 } },

  // Taghazout Bay
  { id: "aourir", name: "Aourir", detail: "Banana Village", regionId: "taghazout-bay", kind: "city", coordinates: { lat: 30.493, lng: -9.638 } },
  { id: "tamraght", name: "Tamraght", regionId: "taghazout-bay", kind: "city", coordinates: { lat: 30.51, lng: -9.668 } },
  { id: "taghazout", name: "Taghazout", detail: "Taghazout Bay resorts", regionId: "taghazout-bay", kind: "city", coordinates: { lat: 30.544, lng: -9.709 } },
  { id: "imsouane", name: "Imsouane", regionId: "taghazout-bay", kind: "city", coordinates: { lat: 30.84, lng: -9.82 } },

  // Souss inland
  { id: "paradise-valley", name: "Paradise Valley", detail: "Atlas foothills", regionId: "souss", kind: "attraction", coordinates: { lat: 30.566, lng: -9.45 } },
  { id: "immouzzer", name: "Immouzzer Ida Outanane", regionId: "souss", kind: "city", coordinates: { lat: 30.672, lng: -9.481 } },
  { id: "taroudant", name: "Taroudant", regionId: "souss", kind: "city", coordinates: { lat: 30.4703, lng: -8.877 } },

  // South coast
  { id: "tiznit", name: "Tiznit", regionId: "south-coast", kind: "city", coordinates: { lat: 29.6974, lng: -9.7316 } },
  { id: "mirleft", name: "Mirleft", regionId: "south-coast", kind: "city", coordinates: { lat: 29.585, lng: -10.037 } },
  { id: "sidi-ifni", name: "Sidi Ifni", regionId: "south-coast", kind: "city", coordinates: { lat: 29.3797, lng: -10.173 } },

  // Long distance
  { id: "essaouira", name: "Essaouira", regionId: "long-distance", kind: "city", coordinates: { lat: 31.5085, lng: -9.7595 } },
  { id: "marrakech-city", name: "Marrakech city", detail: "Medina & Guéliz", regionId: "long-distance", kind: "city", coordinates: { lat: 31.6295, lng: -7.9811 } },
  { id: "rak-airport", name: "Marrakech Menara Airport", shortName: "Marrakech Airport", detail: "RAK", iata: "RAK", regionId: "long-distance", kind: "airport", coordinates: { lat: 31.6069, lng: -8.0363 } },
];

const byId = new Map(locations.map((l) => [l.id, l]));

export function getLocation(id: string | null | undefined): Location | undefined {
  return id ? byId.get(id) : undefined;
}

export const DEFAULT_PICKUP_ID = "aga-airport";
