import { photos } from "@/data/photos";
import type { Vehicle } from "@/types/catalog";

/**
 * The company's fleet: exactly two vehicles. The photos show the same
 * models and colour; TODO(business): replace them with photos of the real vans. TODO(business): confirm passenger seats and luggage capacity —
 * both stay hidden while null. Do not add equipment claims until confirmed.
 */
export const vehicles: Vehicle[] = [
  {
    id: "ford-tourneo-custom",
    name: "Ford Tourneo Custom",
    tagline: "Black private van for transfers and day trips",
    passengers: null,
    luggage: null,
    image: photos.ford,
  },
  {
    id: "peugeot-traveller",
    name: "Peugeot Traveller",
    tagline: "Black private van for transfers and day trips",
    passengers: null,
    luggage: null,
    image: photos.peugeot,
  },
];

export function getVehicle(id: Vehicle["id"]) {
  return vehicles.find((v) => v.id === id)!;
}
