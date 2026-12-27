import type { Experience, ItineraryStop } from "@/types/catalog";

/**
 * Excursions.
 *
 * Paradise Valley, Essaouira, Agadir and Timlaline at sunset come from the business's
 * handwritten notes (Dec 2026). The others, the durations and the times of the day were
 * asked for on 27 December 2026, from the trips offered by other companies in Agadir.
 *
 * Each excursion has its own page at /excursions/[slug], built from `details`. The photos
 * are in data/photos.ts. This list is what a new database starts with
 * (lib/server/content-updates.ts); after that, the admin is the source of truth.
 * TODO(business): confirm every price, time and "included" line marked `confirmed: false`.
 */

/** First and last stops: the page gives them their own sign (lib/catalog/stops.ts). */
export const PICKUP_STOP = "Hotel pickup";
export const DROPOFF_STOP = "Hotel drop-off";

const PICKUP = "Pickup from Agadir & Taghazout";
const TIMES = "Times are a guide: we confirm yours with your booking.";
const TRANSPORT = "Hotel pickup and drop-off";
const VEHICLE = "Air-conditioned vehicle with driver";
const PRIVATE_VEHICLE = "Private air-conditioned vehicle";
const MEALS = "Meals and drinks";
const SAND_SHOES = "Wear closed shoes and bring sunglasses.";
const JACKET = "Bring a light jacket: it gets cooler after sunset.";

/** The stops of a day between the pickup and the way back to the hotel. */
const day = (start: string, end: string, stops: ItineraryStop[]): ItineraryStop[] => [{ title: PICKUP_STOP, time: start }, ...stops, { title: DROPOFF_STOP, time: end }];
const stop = (time: string, title: string, description: string): ItineraryStop => ({ title, description, time });

const GOATS = "They climb up to eat the fruit. Time for photos.";
const CABLE_CAR = stop("", "Agadir cable car", "From the foot of the hill to the kasbah, with the whole bay below you.");
const OUFELLA = stop("", "Agadir Oufella", "The kasbah hill above the city, with a panoramic view over the bay and the port.");

const perPerson = (amount: number): Experience["pricing"] => ({ amount, currency: "MAD", basis: "per_person", qualifier: "from", confirmed: false });
const perVehicle = (amount: number): Experience["pricing"] => ({ amount, currency: "MAD", basis: "per_vehicle", qualifier: "from", confirmed: false });

/** In the order of the website. */
export const excursions: Experience[] = [
  {
    id: "timlaline-canyons",
    type: "excursion",
    title: "Timlaline dunes & hidden canyons",
    location: "Timlaline dunes",
    summary: "Golden sand above the Atlantic, and narrow canyons carved by the rain a short walk away.",
    duration: { minMinutes: 270 },
    pickup: PICKUP,
    pricing: perPerson(330),
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "timlaline-dunes-canyons",
    details: {
      overview: ["Half a day north of Taghazout, where the sand stops at the edge of the ocean. First the canyons, narrow and silent. Then the dunes, while the light turns gold."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("14:30", "19:00", [
        stop("15:45", "Hidden canyons", "A short walk between walls of earth carved by rain and wind."),
        stop("16:45", "Timlaline dunes", "Climb to the top of the sand. The Atlantic is on the other side."),
      ]),
      included: [TRANSPORT, VEHICLE],
      notIncluded: ["Quad, camel ride and sandboarding", MEALS, "Tips"],
      goodToKnow: [SAND_SHOES, JACKET],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "paradise-valley",
    type: "excursion",
    title: "Paradise Valley day trip",
    location: "Atlas foothills",
    summary: "Palm-lined gorges and natural rock pools in the foothills of the High Atlas, with an argan cooperative visit and lunch at a local auberge.",
    duration: { minMinutes: 300 },
    pickup: PICKUP,
    // Notes: "1000 DH". Basis (per vehicle vs per person) to confirm.
    pricing: perVehicle(1000),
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
      schedule: TIMES,
      itinerary: day("09:00", "14:00", [
        stop("09:45", "Argan cooperative", "See how argan oil is made by hand, and taste amlou and argan products."),
        stop("10:30", "Natural pools", "Walk down to the turquoise rock pools between the palms. Time to swim or relax in the shade."),
        stop("12:15", "Lunch at the auberge", "Moroccan lunch at a restaurant-auberge in the valley."),
        stop("13:00", "Fresh juice", "A fresh juice before the drive back to the coast."),
      ]),
      included: [TRANSPORT, PRIVATE_VEHICLE, "Driver for the day"],
      // TODO(business): are lunch and juice included in the price?
      notIncluded: ["Purchases at the cooperative", "Tips"],
      goodToKnow: ["Bring swimwear, a towel and shoes you can walk on rocks with.", "Water levels in the pools depend on the season."],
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
    id: "marrakech-day-trip",
    type: "excursion",
    title: "Marrakech day trip",
    location: "Marrakech",
    summary: "The Majorelle Garden, the souks, a carved madrasa and Jemaa el-Fna at the end of the day.",
    duration: { minMinutes: 840 },
    pickup: PICKUP,
    pricing: perVehicle(2720),
    rating: null,
    image: null,
    destinationId: "marrakech",
    slug: "marrakech-day-trip",
    details: {
      overview: ["Leave early, spend the day in the red city, and sleep in your own hotel the same night. The road takes about three hours each way, and your driver takes care of it."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("07:00", "21:00", [
        stop("10:30", "Majorelle Garden", "A cobalt blue villa, giant cacti and pools in the shade."),
        stop("12:30", "Souks & lunch", "Carpets, leather, ceramics and lanterns. Lunch wherever you like."),
        stop("14:30", "Ben Youssef Madrasa", "Carved cedar, stucco and tiles around a quiet courtyard."),
        stop("16:00", "Jemaa el-Fna", "Juice stalls, musicians and the first smoke from the grills."),
      ]),
      included: [TRANSPORT, PRIVATE_VEHICLE, "Driver for the day"],
      notIncluded: ["Entrance tickets", "Lunch and drinks", "Local guide", "Tips"],
      goodToKnow: ["Majorelle Garden tickets are sold online: book yours before the trip.", "Wear comfortable shoes: the medina is explored on foot."],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "essaouira-day-trip",
    type: "excursion",
    title: "Essaouira day trip",
    location: "Essaouira",
    summary: "The whitewashed medina, ramparts and fishing port of Morocco’s Atlantic gem, with free time to explore.",
    duration: { minMinutes: 660 },
    pickup: PICKUP,
    pricing: perPerson(750),
    rating: null,
    image: { src: "/images/destinations/essaouira.webp", alt: "Essaouira’s white medina and stone ramparts above the Atlantic", width: 375, height: 162, focus: "60% 50%" },
    destinationId: "essaouira",
    slug: "essaouira-day-trip",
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
      schedule: TIMES,
      itinerary: day("08:00", "19:00", [
        stop("08:30", "Coast road to Essaouira", "Drive north along the Atlantic coast, with photo stops on the way."),
        stop("11:15", "Medina & souks", "Wander the whitewashed lanes, craft shops and spice stalls."),
        stop("13:00", "Skala ramparts", "Walk the old sea walls and their cannons above the ocean."),
        stop("14:00", "Fishing port", "See the blue boats and the day’s catch. Lunch wherever you like."),
      ]),
      included: [TRANSPORT, PRIVATE_VEHICLE, "Driver for the day"],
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
    summary: "The marina, the kasbah viewpoint, the Mohammed V mosque and the Souk El Had, in three hours.",
    duration: { minMinutes: 180 },
    pickup: "Pickup anywhere in Agadir",
    // Notes: "1200 DH", with "أقترح 2000 DH" (suggested 2000 DH), for the longer tour with Crocoparc and Dolphin World — to confirm.
    pricing: perVehicle(1200),
    rating: null,
    image: null,
    imageHint: "Agadir Oufella kasbah overlooking the bay",
    destinationId: "agadir",
    slug: "agadir-city-tour",
    details: {
      overview: [
        "The best of Agadir in three hours, with your own driver from your hotel door.",
        "Start at the marina, drive up to the kasbah for the view over the bay, then finish among the stalls of the Souk El Had.",
      ],
      highlights: ["Agadir Marina", "Panoramic view from the Agadir Oufella kasbah", "Mohammed V mosque", "Explore the Souk El Had market"],
      schedule: TIMES,
      itinerary: day("10:00", "13:00", [
        stop("10:15", "Agadir Marina", "Sailing boats, white terraces and the start of the beach promenade."),
        { ...OUFELLA, time: "10:30" },
        stop("11:00", "Mohammed V mosque & argan", "The great mosque of the city from the outside, then a workshop where argan oil is pressed."),
        stop("11:30", "Souk El Had", "Agadir’s great market: spices, argan, crafts, fruit and more."),
      ]),
      included: [TRANSPORT, PRIVATE_VEHICLE, "Private driver"],
      notIncluded: [MEALS, "Tips"],
      goodToKnow: ["The Souk El Had is closed on Mondays."],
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
    id: "crocoparc-cable-car-goats",
    type: "excursion",
    title: "Crocoparc, cable car & tree-climbing goats",
    location: "Agadir",
    summary: "Goats in the trees, crocodiles by the hundred and a cable car above the bay.",
    duration: { minMinutes: 360 },
    pickup: PICKUP,
    // TODO(business): price.
    pricing: null,
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "crocoparc-cable-car-goats",
    details: {
      overview: ["Three stops that children talk about for weeks: goats standing in the argan trees, the crocodiles of Crocoparc, then the cable car up to Agadir Oufella for the view."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("09:00", "15:00", [
        stop("09:45", "Goats in the argan trees", GOATS),
        stop("10:45", "Crocoparc", "Botanical gardens and more than 300 Nile crocodiles."),
        { ...CABLE_CAR, time: "13:15" },
        { ...OUFELLA, time: "13:45" },
      ]),
      // TODO(business): are both tickets included?
      included: [TRANSPORT, VEHICLE, "Crocoparc ticket", "Cable car ticket"],
      notIncluded: ["Tip for the goat herder", MEALS, "Tips"],
      goodToKnow: ["The cable car can stop in strong wind."],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "sandboarding-camel-dinner",
    type: "excursion",
    title: "Sandboarding, camel ride & dinner",
    location: "Timlaline dunes",
    summary: "Slide down the dunes, cross them on a camel, then sit down to dinner as night falls.",
    duration: { minMinutes: 360 },
    pickup: PICKUP,
    pricing: perPerson(600),
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "sandboarding-camel-dinner",
    details: {
      overview: ["An afternoon in the sand that runs into the evening. Sandboards first, camels when the light softens, then tea and a Moroccan dinner after sunset."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("15:00", "21:00", [
        stop("16:15", "Sandboarding", "Slide down the soft dunes — no experience needed."),
        stop("17:15", "Camel riding", "A slow ride through the dunes."),
        stop("18:15", "Tea time with the sunset", "Moroccan mint tea while the sun goes down over the dunes."),
        stop("19:00", "Moroccan dinner", "Tagine, salads and warm bread, after sunset."),
      ]),
      included: [TRANSPORT, VEHICLE, "Sandboarding", "Camel riding", "Moroccan tea", "Dinner"],
      notIncluded: ["Quad riding", "Tips"],
      goodToKnow: [SAND_SHOES, JACKET, "Tell us about allergies or a special diet when you book."],
      gallery: [],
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
    pickup: PICKUP,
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
      included: [TRANSPORT, "Quad riding", "Camel riding", "Sandboarding", "Moroccan tea"],
      notIncluded: ["Tips"],
      goodToKnow: [SAND_SHOES, JACKET],
      gallery: [
        { hint: "Quad riding in the dunes", image: null },
        { hint: "Camel ride", image: null },
        { hint: "Sandboarding", image: null },
        { hint: "Tea at sunset", image: null },
      ],
      confirmed: false,
    },
  },
  {
    id: "dolphin-world",
    type: "excursion",
    title: "Dolphin World with tickets & transfer",
    location: "Agadir",
    summary: "The dolphin and sea lion show on the seafront north of Agadir, with your ticket and the ride there and back.",
    duration: { minMinutes: 120 },
    pickup: PICKUP,
    // TODO(business): price.
    pricing: null,
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "dolphin-world-agadir",
    details: {
      overview: ["We drive you to Dolphin World, on the seafront at Anza, with your tickets ready. After the show, we take you back to your hotel."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("15:00", "17:00", [
        stop("15:30", "Dolphin World", "Tickets in hand, find your seat facing the pool."),
        stop("15:45", "The show", "Dolphins and sea lions, for about 40 minutes."),
      ]),
      included: [TRANSPORT, VEHICLE, "Dolphin World ticket"],
      notIncluded: [MEALS, "Tips"],
      goodToKnow: ["Show times change during the year: we confirm yours with your booking."],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "tree-climbing-goats",
    type: "excursion",
    title: "Tree-climbing goats",
    location: "Near Agadir",
    summary: "Goats standing in the branches of the argan trees: a sight this corner of Morocco is famous for.",
    duration: { minMinutes: 120 },
    pickup: PICKUP,
    pricing: perPerson(220),
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "tree-climbing-goats",
    details: {
      overview: ["They climb for the fruit of the argan tree, which grows almost nowhere else in the world. A short trip from your hotel, for the photo everyone will ask you about."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("10:00", "12:00", [stop("10:45", "Goats in the argan trees", GOATS)]),
      included: [TRANSPORT, VEHICLE],
      notIncluded: ["Tip for the goat herder", "Tips"],
      goodToKnow: ["The goats belong to local herders, who expect a small tip for photos."],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "agadir-cable-car",
    type: "excursion",
    title: "Agadir cable car",
    location: "Agadir",
    summary: "Up to the Agadir Oufella kasbah by cable car, with the bay, the port and the beach below.",
    duration: { minMinutes: 120 },
    pickup: PICKUP,
    pricing: perPerson(330),
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "agadir-cable-car",
    details: {
      overview: ["The quickest way to see all of Agadir at once. The cabins leave from the foot of the hill and climb to the kasbah, where the view runs from the port to the far end of the beach."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("17:00", "19:00", [
        { ...CABLE_CAR, time: "17:30" },
        { ...OUFELLA, time: "17:45" },
      ]),
      // TODO(business): is the ticket included?
      included: [TRANSPORT, VEHICLE, "Cable car ticket"],
      notIncluded: [MEALS, "Tips"],
      goodToKnow: ["The cable car can stop in strong wind."],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "taghazout-aghroud",
    type: "excursion",
    title: "Taghazout, Aghroud & the skatepark",
    location: "Taghazout Bay",
    summary: "A painted fishing village, the surf village of Taghazout and a skatepark above the ocean.",
    duration: { minMinutes: 240 },
    pickup: PICKUP,
    pricing: perPerson(220),
    rating: null,
    image: null,
    destinationId: "taghazout",
    slug: "taghazout-aghroud-skatepark",
    details: {
      overview: ["The coast north of Agadir in one afternoon. The painted walls of Aghroud, the lanes and surf cafés of Taghazout, then the skatepark as the sun goes down."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("14:30", "18:30", [
        stop("15:15", "Aghroud", "Painted walls in every colour. Time for photos."),
        stop("16:15", "Taghazout", "Down the lanes to the beach, between surf shops and blue boats."),
        stop("17:15", "Taghazout skatepark", "Watch the skaters, with the ocean behind them."),
      ]),
      included: [TRANSPORT, VEHICLE],
      notIncluded: [MEALS, "Tips"],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "taroudant-tiout",
    type: "excursion",
    title: "Taroudant & Tiout oasis",
    location: "Taroudant",
    summary: "Ochre city walls, lively souks and a palm grove below an old kasbah.",
    duration: { minMinutes: 480 },
    pickup: PICKUP,
    pricing: perVehicle(1300),
    rating: null,
    image: null,
    destinationId: "taroudant",
    slug: "taroudant-tiout-oasis",
    details: {
      overview: ["They call it little Marrakech: the same red walls, without the crowds. After the souks of Taroudant, the road goes on to Tiout, a palm oasis at the foot of the Anti-Atlas."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("09:00", "17:00", [
        stop("10:30", "Taroudant ramparts", "Along the city walls, then through the gates on foot."),
        stop("11:30", "Taroudant souks", "Silver, leather and spices. Lunch near the main square, if you like."),
        stop("14:00", "Tiout oasis", "Walk through the palm grove, then up to the kasbah for the view."),
      ]),
      included: [TRANSPORT, PRIVATE_VEHICLE, "Driver for the day"],
      notIncluded: ["Lunch and drinks", "Donkey ride in the palm grove", "Local guide", "Tips"],
      goodToKnow: ["Wear shoes you can walk in: the oasis is explored on foot."],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "souss-massa",
    type: "excursion",
    title: "Souss-Massa National Park",
    location: "Souss-Massa",
    summary: "A river mouth between the dunes, and one of the rarest birds in the world: the northern bald ibis.",
    duration: { minMinutes: 300 },
    pickup: PICKUP,
    pricing: perVehicle(1300),
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "souss-massa-national-park",
    details: {
      overview: ["South of Agadir, the Massa river reaches the ocean between the dunes. Flamingos stop here on their way, and the northern bald ibis, gone from almost everywhere else, still nests along this coast."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("08:00", "13:00", [
        stop("09:15", "Massa estuary", "Walk along the river to the ocean. Bring binoculars if you have some."),
        stop("11:15", "Massa village", "A short stop among the gardens of the oasis."),
      ]),
      included: [TRANSPORT, PRIVATE_VEHICLE, "Private driver"],
      notIncluded: ["Park guide", MEALS, "Tips"],
      goodToKnow: ["The birds change with the season, and mornings are the best time to see them.", SAND_SHOES],
      gallery: [],
      confirmed: false,
    },
  },
  {
    id: "hot-air-balloon",
    type: "excursion",
    title: "Hot air balloon at sunrise",
    location: "Near Agadir",
    summary: "An hour in the air as the sun comes up, then a Moroccan breakfast on the ground.",
    duration: { minMinutes: 300 },
    pickup: PICKUP,
    pricing: perPerson(2720),
    rating: null,
    image: null,
    destinationId: "agadir",
    slug: "hot-air-balloon-agadir",
    details: {
      overview: ["You leave while it is still dark. The balloon fills in the half-light, you climb in, and the plain turns gold below you. Breakfast is served after landing."],
      highlights: [],
      schedule: TIMES,
      itinerary: day("05:00", "10:00", [
        stop("06:00", "Tea and safety briefing", "The pilot explains the flight while the balloon fills."),
        stop("07:00", "The flight", "About an hour above the valleys and the plain."),
        stop("08:30", "Breakfast", "A traditional Moroccan breakfast, and your flight certificate."),
      ]),
      included: [TRANSPORT, VEHICLE, "Balloon flight", "Breakfast", "Flight certificate"],
      notIncluded: ["Tips"],
      goodToKnow: ["Flights depend on the weather.", "The departure time follows the sunrise.", "Dress warmly: mornings are cool."],
      gallery: [],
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
