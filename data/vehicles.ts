import type { Vehicle } from "@/types/catalog";

/**
 * The company's fleet: exactly two vehicles. Photos are supplied by the
 * business. TODO(business): confirm passenger seats and luggage capacity —
 * both stay hidden while null. Do not add equipment claims until confirmed.
 */
export const vehicles: Vehicle[] = [
  {
    id: "ford-tourneo-custom",
    name: "Ford Tourneo Custom",
    tagline: "Black private van for transfers and day trips",
    passengers: null,
    luggage: null,
    image: {
      src: "/images/fleet/ford-tourneo-custom-agadir-coast.webp",
      alt: "Black Ford Tourneo Custom with its sliding door open on Agadir’s seafront, beach and kasbah hill behind",
      width: 1448,
      height: 1086,
      focus: "50% 62%",
    },
  },
  {
    id: "peugeot-traveller",
    name: "Peugeot Traveller",
    tagline: "Black private van for transfers and day trips",
    passengers: null,
    luggage: null,
    image: {
      src: "/images/fleet/peugeot-traveller-moroccan-riad.webp",
      alt: "Black Peugeot Traveller parked at golden hour in front of a carved Moroccan archway with lanterns",
      width: 1448,
      height: 1086,
      focus: "45% 62%",
    },
  },
];

export function getVehicle(id: Vehicle["id"]) {
  return vehicles.find((v) => v.id === id)!;
}
