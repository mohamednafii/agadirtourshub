import type { Experience } from "@/types/catalog";

/**
 * Excursions — content from the business's handwritten notes (Dec 2026).
 *
 * Each excursion has its own page at /excursions/[slug], built from
 * `details`. Photos marked `image: null` are placeholders: drop the file in
 * /public/images/excursions/ and fill in the ImageAsset.
 * TODO(business): confirm every price, duration and itinerary marked
 * `confirmed: false` before launch.
 */
export const excursions: Experience[] = [
  {
    id: "paradise-valley",
    type: "excursion",
    title: "Paradise Valley day trip",
    location: "Atlas foothills",
    summary: "Palm-lined gorges and natural rock pools in the foothills of the High Atlas, with an argan cooperative visit and lunch at a local auberge.",
    duration: { minMinutes: 300, maxMinutes: 420 },
    pickup: "Pickup from Agadir & Taghazout",
    // Notes: "1000 DH". Basis (per vehicle vs per person) to confirm.
    pricing: { amount: 1000, currency: "MAD", basis: "per_vehicle", qualifier: "from", confirmed: false },
    rating: null,
    image: { src: "/images/destinations/paradise-valley-rock-pools.webp", alt: "Clear turquoise pool fed by small waterfalls in the palm gorges of Paradise Valley", width: 1672, height: 941, focus: "52% 62%" },
    destinationId: "paradise-valley",
    slug: "paradise-valley-day-trip",
    highlight: "Most popular",
    details: {
      overview: [
        "Leave the coast behind for the palm gorges of Paradise Valley, in the foothills of the High Atlas. Your private driver takes you up the valley road at your own pace.",
        "On the way you stop at a women’s argan cooperative, then spend time at the natural rock pools before lunch at a local auberge.",
      ],
      highlights: [
        "Stop at an argan cooperative",
        "Swim and relax at the natural pools",
        "Lunch at a local restaurant-auberge",
        "Fresh juice in the valley",
        "Private vehicle and driver for your group",
      ],
      itinerary: [
        { title: "Argan cooperative", description: "See how argan oil is made by hand, and taste amlou and argan products." },
        { title: "Natural pools", description: "Walk down to the turquoise rock pools between the palms. Time to swim or relax in the shade." },
        { title: "Lunch at the auberge", description: "Moroccan lunch at a restaurant-auberge in the valley." },
        { title: "Fresh juice", description: "A fresh juice before the drive back to the coast." },
      ],
      included: ["Hotel pickup and drop-off", "Private air-conditioned vehicle", "Driver for the day"],
      // TODO(business): are lunch and juice included in the price?
      notIncluded: ["Purchases at the cooperative", "Tips"],
      goodToKnow: [
        "Bring swimwear, a towel and shoes you can walk on rocks with.",
        "Water levels in the pools depend on the season.",
      ],
      gallery: [
        { hint: "Women at the argan cooperative", image: null },
        { hint: "Natural pool with swimmers", image: null },
        { hint: "Lunch table at the auberge", image: null },
        { hint: "Fresh juice / valley view", image: null },
      ],
      confirmed: false,
    },
  },
  {
    id: "essaouira-day-trip",
    type: "excursion",
    title: "Essaouira day trip",
    location: "Essaouira",
    summary: "The whitewashed medina, ramparts and fishing port of Morocco’s Atlantic gem, with free time to explore.",
    duration: { minMinutes: 540 },
    pickup: "Pickup from Agadir & Taghazout",
    pricing: { amount: 750, currency: "MAD", basis: "per_person", qualifier: "from", confirmed: false },
    rating: null,
    image: { src: "/images/destinations/essaouira.webp", alt: "Essaouira’s white medina and stone ramparts above the Atlantic", width: 375, height: 162, focus: "60% 50%" },
    destinationId: "essaouira",
    slug: "essaouira-day-trip",
    // TODO(business): the notes give no details for Essaouira — the
    // itinerary below is a standard outline to confirm or replace.
    details: {
      overview: [
        "A full day on the Atlantic coast north of Agadir. Your private driver takes you along the coast road to Essaouira, a UNESCO-listed medina known for its ramparts, galleries and blue fishing boats.",
      ],
      highlights: [
        "Scenic coast road from Agadir",
        "Free time in the medina and souks",
        "The Skala ramparts and their sea views",
        "The fishing port and its blue boats",
        "Private vehicle and driver for your group",
      ],
      itinerary: [
        { title: "Coast road to Essaouira", description: "Drive north along the Atlantic coast, with photo stops on the way." },
        { title: "Medina & souks", description: "Wander the whitewashed lanes, craft shops and spice stalls." },
        { title: "Skala ramparts", description: "Walk the old sea walls and their cannons above the ocean." },
        { title: "Fishing port", description: "See the blue boats and the day’s catch. Lunch wherever you like." },
      ],
      included: ["Hotel pickup and drop-off", "Private air-conditioned vehicle", "Driver for the day"],
      notIncluded: ["Lunch and drinks", "Guided tour of the medina", "Tips"],
      gallery: [
        { hint: "Blue fishing boats in the port", image: null },
        { hint: "Skala ramparts and cannons", image: null },
        { hint: "Medina street / souk", image: null },
        { hint: "Coast road view", image: null },
      ],
      confirmed: false,
    },
  },
  {
    id: "agadir-city-tour",
    type: "excursion",
    title: "Agadir city tour",
    location: "Agadir",
    summary: "Crocoparc, the Souk El Had market and the Agadir Oufella kasbah with its view over the bay, with a private driver.",
    duration: { minMinutes: 300, maxMinutes: 360 },
    pickup: "Pickup anywhere in Agadir",
    // Notes: "1200 DH", with "أقترح 2000 DH" (suggested 2000 DH) — to confirm.
    pricing: { amount: 1200, currency: "MAD", basis: "per_vehicle", qualifier: "from", confirmed: false },
    rating: null,
    image: null,
    imageHint: "Agadir Oufella kasbah overlooking the bay",
    destinationId: "agadir",
    slug: "agadir-city-tour",
    details: {
      overview: [
        "Discover Agadir’s highlights in one relaxed day, with your own driver from your hotel door.",
        "Start among the crocodiles and gardens of Crocoparc, shop at the huge Souk El Had, then finish on the Agadir Oufella hill for the best view over the bay.",
      ],
      highlights: [
        "Visit Crocoparc",
        "Explore the Souk El Had market",
        "Stop at Delphine Place",
        "Panoramic view from the Agadir Oufella kasbah",
        "Lunch break wherever you want",
      ],
      itinerary: [
        { title: "Crocoparc", description: "Botanical gardens and more than 300 Nile crocodiles." },
        { title: "Souk El Had", description: "Agadir’s great market: spices, argan, crafts, fruit and more." },
        // TODO(business): confirm what "Delphine place" refers to in the notes.
        { title: "Delphine Place" },
        { title: "Agadir Oufella", description: "The kasbah hill above the city, with a panoramic view over the bay and the port." },
      ],
      included: ["Hotel pickup and drop-off", "Private air-conditioned vehicle", "Driver for the day"],
      notIncluded: ["Entrance fees (Crocoparc)", "Lunch and drinks", "Tips"],
      goodToKnow: ["The lunch break is flexible: tell your driver where you would like to eat."],
      gallery: [
        { hint: "Crocodiles at Crocoparc", image: null },
        { hint: "Stalls at Souk El Had", image: null },
        { hint: "Delphine Place", image: null },
        { hint: "View over the bay from Agadir Oufella", image: null },
      ],
      confirmed: false,
    },
  },
  {
    id: "timlaline-sunset",
    type: "excursion",
    title: "Timlaline dunes at sunset",
    location: "Timlaline dunes",
    summary: "An afternoon in the golden dunes: quad, camel ride and sandboarding, then Moroccan tea as the sun goes down.",
    duration: { minMinutes: 240, maxMinutes: 300 },
    pickup: "Pickup from Agadir & Taghazout",
    // Notes: "800 DH / personne".
    pricing: { amount: 800, currency: "MAD", basis: "per_person", qualifier: "fixed", confirmed: true },
    rating: null,
    image: null,
    imageHint: "Quads or camels in the Timlaline dunes at sunset",
    destinationId: "agadir",
    slug: "timlaline-sunset",
    details: {
      overview: [
        "Swap the beach for the dunes. In the afternoon your driver takes you to the golden sand of Timlaline for an outdoor half-day that ends with the sunset.",
      ],
      highlights: ["Quad riding", "Camel riding", "Sandboarding", "Moroccan tea with the sunset"],
      schedule: "Departure around 3:00 pm, back after sunset",
      itinerary: [
        { title: "Arrival in the dunes", time: "≈ 3:00 pm" },
        { title: "Quad riding", description: "Ride across the dunes and sandy tracks." },
        { title: "Camel riding", description: "A slow ride through the dunes." },
        { title: "Sandboarding", description: "Slide down the soft dunes — no experience needed." },
        { title: "Tea time with the sunset", description: "Moroccan mint tea while the sun goes down over the dunes.", time: "Sunset" },
      ],
      included: ["Hotel pickup and drop-off", "Quad riding", "Camel riding", "Sandboarding", "Moroccan tea"],
      notIncluded: ["Tips"],
      goodToKnow: [
        "Wear closed shoes and bring sunglasses.",
        "Bring a light jacket: it gets cooler after sunset.",
      ],
      gallery: [
        { hint: "Quad riding in the dunes", image: null },
        { hint: "Camel ride", image: null },
        { hint: "Sandboarding", image: null },
        { hint: "Tea at sunset", image: null },
      ],
      confirmed: false,
    },
  },
];

/**
 * Activities — DEMONSTRATION DATA. Starting prices are not yet confirmed by
 * the business (`confirmed: false`). Ratings stay null until genuine review
 * data is connected — never fill them with sample values.
 */
export const activities: Experience[] = [
  {
    id: "quad-biking",
    type: "activity",
    title: "Quad biking in the dunes",
    location: "Near Agadir",
    summary: "Ride across sand dunes and coastal tracks with an experienced guide.",
    duration: { minMinutes: 120 },
    pricing: { amount: 400, currency: "MAD", basis: "per_person", qualifier: "from", confirmed: false },
    rating: null,
    image: { src: "/images/activities/quad-biking.webp", alt: "Rider on a red quad bike in golden sand dunes", width: 376, height: 134, focus: "60% 50%" },
    destinationId: "agadir",
    slug: "quad-biking-agadir",
  },
  {
    id: "camel-riding",
    type: "activity",
    title: "Camel ride at sunset",
    location: "Near Agadir",
    summary: "A slow, scenic camel trek along the coast as the sun goes down.",
    duration: { minMinutes: 60 },
    pricing: { amount: 200, currency: "MAD", basis: "per_person", qualifier: "from", confirmed: false },
    rating: null,
    image: { src: "/images/activities/camel-riding.webp", alt: "Camel caravan walking along the beach at sunset", width: 372, height: 134 },
    destinationId: "agadir",
    slug: "camel-ride-agadir",
  },
  {
    id: "horse-riding",
    type: "activity",
    title: "Horse riding on the beach",
    location: "Agadir coast",
    summary: "Canter along wide Atlantic beaches, suitable for beginners and experienced riders.",
    duration: { minMinutes: 60 },
    pricing: { amount: 300, currency: "MAD", basis: "per_person", qualifier: "from", confirmed: false },
    rating: null,
    image: { src: "/images/activities/horse-riding.webp", alt: "Rider on a chestnut horse at the water’s edge", width: 312, height: 134 },
    destinationId: "agadir",
    slug: "horse-riding-agadir",
  },
  {
    id: "surf-lessons",
    type: "activity",
    title: "Surf lesson",
    location: "Taghazout Bay",
    summary: "Learn to surf on one of Morocco’s best-known surf coasts, with equipment provided.",
    duration: { minMinutes: 120 },
    pricing: { amount: 200, currency: "MAD", basis: "per_person", qualifier: "from", confirmed: false },
    rating: null,
    image: { src: "/images/activities/surfing.webp", alt: "Surfer riding a turquoise wave", width: 266, height: 134 },
    destinationId: "taghazout",
    slug: "surf-lessons-taghazout",
  },
  {
    id: "sandboarding",
    type: "activity",
    title: "Sandboarding",
    location: "Dunes near Agadir",
    summary: "Carve down soft dunes on a sandboard — no previous experience needed.",
    duration: { minMinutes: 120 },
    pricing: { amount: 300, currency: "MAD", basis: "per_person", qualifier: "from", confirmed: false },
    rating: null,
    image: { src: "/images/activities/sandboarding.webp", alt: "Sandboarder riding down a steep golden dune", width: 255, height: 134 },
    destinationId: "agadir",
    slug: "sandboarding-agadir",
  },
];

export const allExperiences = [...excursions, ...activities];

export function getExperience(id: string) {
  return allExperiences.find((e) => e.id === id);
}

export function getExcursionBySlug(slug: string) {
  return excursions.find((e) => e.slug === slug);
}
