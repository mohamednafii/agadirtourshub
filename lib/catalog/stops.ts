import { DROPOFF_STOP, PICKUP_STOP } from "@/data/experiences";
import type { Experience, ItineraryStop } from "@/types/catalog";
import type { TripCatalog } from "./index";

const KINDS: Record<string, ItineraryStop["kind"]> = { [PICKUP_STOP]: "pickup", [DROPOFF_STOP]: "dropoff" };

function mark(e: Experience): Experience {
  if (!e.details) return e;
  const itinerary = e.details.itinerary.map((s) => {
    const kind = KINDS[s.title.trim()];
    if (!kind) return s;
    // The pickup says where we come: the same line as in the admin.
    return { ...s, kind, ...(kind === "pickup" && !s.description && e.pickup ? { description: e.pickup } : {}) };
  });
  return { ...e, details: { ...e.details, itinerary } };
}

/** Recognises the first and last stops of a day by their English title, before the texts are translated. */
export function withStopKinds(catalog: TripCatalog): TripCatalog {
  return { ...catalog, excursions: catalog.excursions.map(mark), activities: catalog.activities.map(mark) };
}
