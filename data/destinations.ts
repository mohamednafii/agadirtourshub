import type { Destination } from "@/types/catalog";

export const destinations: Destination[] = [
  {
    id: "agadir",
    name: "Agadir",
    kicker: "Your base on the Atlantic",
    description: "Ten kilometres of sandy bay, a lively marina and the kasbah hill above it all — the easy starting point for everything else.",
    image: { src: "/images/destinations/agadir-seafront-beach.webp", alt: "Agadir’s long sandy beach and palm-lined seafront curving below the hills on a sunny day", width: 1150, height: 658, focus: "58% 50%" },
    transferLocationId: "agadir-bay",
    slug: "agadir",
  },
  {
    id: "taghazout",
    name: "Taghazout",
    kicker: "Surf village",
    description: "Laid-back surf breaks, cafés and new resorts along Taghazout Bay.",
    fromAgadir: "≈ 30 min from Agadir",
    image: { src: "/images/destinations/taghazout-surf-village.webp", alt: "Surfers in the waves beside Taghazout’s whitewashed, blue-shuttered village and beach cafés", width: 1672, height: 941, focus: "64% 50%" },
    transferLocationId: "taghazout",
    slug: "taghazout",
  },
  {
    id: "paradise-valley",
    name: "Paradise Valley",
    kicker: "Atlas foothills",
    description: "Palm gorges and natural pools in the mountains.",
    fromAgadir: "≈ 1 h from Agadir",
    image: { src: "/images/destinations/paradise-valley-rock-pools.webp", alt: "Turquoise rock pool and small waterfalls among palms and oleander in Paradise Valley", width: 1672, height: 941, focus: "55% 55%" },
    transferLocationId: "paradise-valley",
    slug: "paradise-valley",
  },
  {
    id: "essaouira",
    name: "Essaouira",
    kicker: "Atlantic medina",
    description: "Ramparts, galleries and the blue boats of the port.",
    fromAgadir: "≈ 3 h from Agadir",
    image: { src: "/images/destinations/essaouira.webp", alt: "Essaouira ramparts and white houses by the sea", width: 375, height: 162, focus: "62% 50%" },
    transferLocationId: "essaouira",
    slug: "essaouira",
  },
  {
    id: "marrakech",
    name: "Marrakech",
    kicker: "The Red City",
    description: "Souks, palaces and Jemaa el-Fnaa square.",
    fromAgadir: "≈ 3 h 15 from Agadir",
    image: { src: "/images/destinations/marrakech.webp", alt: "Koutoubia minaret framed by palm trees in Marrakech", width: 453, height: 162, focus: "48% 50%" },
    transferLocationId: "marrakech-city",
    slug: "marrakech",
  },
];

export function getDestination(id: string) {
  return destinations.find((d) => d.id === id);
}
