import type { TripCatalog } from "@/lib/catalog";
import type { Experience, ExperienceDetails } from "@/types/catalog";

/**
 * Page content of the activities, used until the business writes its own in
 * the admin ("Page de l'offre"): what is written there always wins.
 *
 * TODO(business): these plans describe how such an activity usually runs.
 * Confirm or correct every step and every "included" line before launch.
 */
type ActivityPage = Omit<ExperienceDetails, "gallery" | "highlights" | "confirmed">;

const MEETING = "We agree on the pickup or meeting point with you when we confirm.";

export const ACTIVITY_PAGES: Record<string, ActivityPage> = {
  "quad-biking": {
    overview: ["Two hours of sand, wind and open space. You follow your guide out of town and into the dunes, at a pace that suits the group."],
    itinerary: [
      { title: "Helmet on", description: "Your guide shows you the controls, then you try them on flat ground." },
      { title: "Into the dunes", description: "Follow the guide along sandy tracks and over the first ridges." },
      { title: "Stop at the top", description: "Engines off, view on. Time for photos." },
      { title: "The ride back", description: "Coastal tracks, back to where you started." },
    ],
    included: ["Quad bike", "Helmet", "Guide"],
    notIncluded: ["Tips"],
    goodToKnow: ["Wear closed shoes and bring sunglasses.", MEETING],
  },
  "camel-riding": {
    overview: ["The slowest way to see the coast, and the best one. An hour in the saddle while the light turns gold."],
    itinerary: [
      { title: "Meet your camel", description: "Your guide helps you up. Hold on when it stands." },
      { title: "Along the shore", description: "An easy walk in single file, led by the guide." },
      { title: "Sunset", description: "Stop to watch the sun go down over the Atlantic." },
    ],
    included: ["Camel ride", "Guide"],
    notIncluded: ["Tips"],
    goodToKnow: ["Long trousers are more comfortable in the saddle.", "The start time follows the sunset.", MEETING],
  },
  "horse-riding": {
    overview: ["Wide Atlantic beach, wet sand, a horse that knows the way. Good for a first ride, better if you like to canter."],
    itinerary: [
      { title: "Meet your horse", description: "We match you with a horse that suits your level." },
      { title: "Down to the beach", description: "Start at a walk, with your guide alongside." },
      { title: "Along the water", description: "Trot or canter if you are comfortable. Stay at a walk if you prefer." },
    ],
    included: ["Horse and tack", "Guide"],
    notIncluded: ["Tips"],
    goodToKnow: ["Wear long trousers and closed shoes.", "Tell us your riding level when you book.", MEETING],
  },
  "surf-lessons": {
    overview: ["Taghazout is where Morocco surfs. In two hours you go from lying on the sand to standing on your first wave."],
    itinerary: [
      { title: "Board and wetsuit", description: "Your instructor picks the right size for you." },
      { title: "On the sand", description: "Warm up, then learn to paddle and stand up." },
      { title: "In the water", description: "Your first waves, with the instructor next to you." },
      { title: "Your turn", description: "Practise on your own until the end of the lesson." },
    ],
    included: ["Surf lesson", "Board and wetsuit"],
    notIncluded: ["Tips"],
    goodToKnow: ["Bring swimwear and a towel.", "You need to be able to swim.", "The beach depends on the waves of the day.", MEETING],
  },
  sandboarding: {
    overview: ["Snowboarding without the snow. Climb a dune, point the board down, repeat until you have sand everywhere."],
    itinerary: [
      { title: "Pick a dune", description: "Start small, with a few tips on how to stand and turn." },
      { title: "First runs", description: "Standing or sitting, whichever feels right." },
      { title: "Go higher", description: "Climb further up for longer, faster runs." },
    ],
    included: ["Sandboard", "Guide"],
    notIncluded: ["Tips"],
    goodToKnow: ["No experience needed.", "Wear light clothes and bring sunglasses.", MEETING],
  },
};

const page = (e: Experience): ExperienceDetails => ({
  ...(ACTIVITY_PAGES[e.id] ?? { overview: [e.summary], itinerary: [], included: [] }),
  highlights: [],
  gallery: e.gallery ?? [],
  confirmed: false,
});

/** Gives every trip a page: the search always leads to one. */
export function withPages(catalog: TripCatalog): TripCatalog {
  const add = (e: Experience): Experience => (e.details ? e : { ...e, details: page(e) });
  return { ...catalog, excursions: catalog.excursions.map(add), activities: catalog.activities.map(add) };
}
