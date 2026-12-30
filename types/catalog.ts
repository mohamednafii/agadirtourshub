/**
 * Catalog domain types.
 *
 * These mirror the shapes the future booking backend is expected to return.
 * Today they are populated from `/data` (demonstration content); swapping the
 * data source for API responses must not require component changes.
 */

export type CurrencyCode = "MAD" | "EUR" | "USD" | "GBP";

/** ISO-8601 duration-ish helper used for display only. */
export interface DurationRange {
  /** Minimum duration in minutes. */
  minMinutes: number;
  /** Optional maximum duration in minutes (for "up to" ranges). */
  maxMinutes?: number;
}

export interface Pricing {
  /** Amount in the smallest display unit of `currency` (whole MAD today). */
  amount: number;
  currency: CurrencyCode;
  /** How the price applies. */
  basis: "per_vehicle" | "per_person" | "per_group";
  /** "from" prices are the lowest bookable option, not a quote. */
  qualifier: "from" | "fixed";
  /**
   * false while the value is demonstration data that the business has not
   * confirmed. The backend will become the authoritative source.
   */
  confirmed: boolean;
}

export interface Rating {
  /** Average on a 0–5 scale. */
  average: number;
  count: number;
  source: "google" | "agadirtourshub";
}

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position used when the image is cropped by its container. */
  focus?: string;
  /** Short silent loop shown over the photo while it is on screen. */
  film?: string;
}

/** Films shown together under one title. The first one is tall (9:16), the four others are wide (16:9). */
export interface FilmSet {
  title: string;
  films: ImageAsset[];
}

export type LocationKind = "airport" | "city" | "area" | "attraction";

export interface Region {
  id: string;
  name: string;
}

export interface Location {
  id: string;
  name: string;
  /** Used in titles when the full name is too long. */
  shortName?: string;
  /** Short secondary label (e.g. airport code or area). */
  detail?: string;
  regionId: string;
  kind: LocationKind;
  /** Approximate coordinates, for future distance/maps features. */
  coordinates: { lat: number; lng: number };
  /** IATA code for airports. */
  iata?: string;
}

export interface Vehicle {
  id: "ford-tourneo-custom" | "peugeot-traveller";
  /** Make and model as the traveller will see it on the day. */
  name: string;
  /** Short, factual caption — no unconfirmed equipment claims. */
  tagline: string;
  /** Seats available to passengers. null until the business confirms. */
  passengers: { min: number; max: number } | null;
  /** Number of standard suitcases. null until the business confirms. */
  luggage: number | null;
  image: ImageAsset;
}

export interface Transfer {
  id: string;
  fromLocationId: string;
  toLocationId: string;
  /** Display labels (may be shorter than location names). */
  fromLabel: string;
  toLabel: string;
  distanceKm: number;
  duration: DurationRange;
  vehicles: Vehicle["id"][];
  pricing: Pricing;
  kind: "airport" | "intercity";
  /** Address of its page: /transfers/[slug]. */
  slug: string;
  /** Day of the last admin edit, for the sitemap. */
  updatedAt?: string;
}

export type ExperienceType = "excursion" | "activity";

/**
 * A reserved place for a photo. `image` stays null until the real photo is
 * supplied; the UI then shows a placeholder. `hint` says what the photo
 * should show, so the business knows which picture to send.
 */
export interface PhotoSlot {
  hint: string;
  image: ImageAsset | null;
}

export interface ItineraryStop {
  title: string;
  description?: string;
  /** Optional time or moment label, e.g. "3:00 pm" or "Sunset". */
  time?: string;
  /** Where the guest is picked up or dropped off. Set by lib/catalog/stops.ts, not stored in the database. */
  kind?: "pickup" | "dropoff";
  /** Set by the photo layer (data/photos.ts), not stored in the database. */
  image?: ImageAsset;
}

/** Content for an experience's own page (/excursions/[slug]). */
export interface ExperienceDetails {
  /** Short opening paragraphs. */
  overview: string[];
  /** Activities or highlights, shown as a checklist. */
  highlights: string[];
  /** Stops in order. The pickup and the way back are added when they are not in the list. */
  itinerary: ItineraryStop[];
  included: string[];
  notIncluded?: string[];
  /** e.g. "Departure around 3:00 pm, back after sunset". */
  schedule?: string;
  goodToKnow?: string[];
  /** Extra photos below the main image (up to 4 are shown in the header grid). */
  gallery: PhotoSlot[];
  /** Photos shown next to the main one at the top of the page. Set by the photo layer (data/photos.ts), not stored. */
  heroSides?: ImageAsset[];
  /** Films of the page. Set by the photo layer too. */
  films?: FilmSet;
  /**
   * false while the content comes from the business's handwritten notes and
   * still has to be confirmed. TODO(business).
   */
  confirmed: boolean;
}

export interface Experience {
  id: string;
  type: ExperienceType;
  title: string;
  /** Where the experience takes place. */
  location: string;
  summary: string;
  duration: DurationRange;
  /** e.g. "Hotel pickup in Agadir & Taghazout" */
  pickup?: string;
  pricing: Pricing | null;
  rating: Rating | null;
  /** Main photo. null = placeholder until the photo is supplied. */
  image: ImageAsset | null;
  /** What the main photo should show (used by the placeholder). */
  imageHint?: string;
  /** Destination this experience belongs to (for search). */
  destinationId: string;
  slug: string;
  highlight?: string;
  /** Day of the last admin edit, for the sitemap. */
  updatedAt?: string;
  /** Photos uploaded for an experience whose page text is not written yet; they join its built-in page (data/activity-pages.ts). */
  gallery?: PhotoSlot[];
  /** Present when the experience has its own detail page. */
  details?: ExperienceDetails;
}

/** An experience that has its own page. */
export type DetailedExperience = Experience & { details: ExperienceDetails };

export interface Destination {
  id: string;
  name: string;
  kicker: string;
  description: string;
  /** Typical travel time from Agadir, for display. */
  fromAgadir?: string;
  image: ImageAsset;
  /** Location used to pre-fill a transfer search to this destination. */
  transferLocationId?: string;
  slug: string;
}

export interface Review {
  id: string;
  authorName: string;
  authorCountry?: string;
  rating: number;
  text: string;
  /** ISO date string. */
  date: string;
  verifiedBooking: boolean;
  source: "google" | "agadirtourshub";
  serviceLabel?: string;
}

export interface ReviewSummary {
  average: number;
  count: number;
  source: "google" | "agadirtourshub";
  profileUrl?: string;
}

export interface FaqItem {
  id: string;
  category: "booking" | "transfers" | "excursions" | "payments" | "cancellations" | "luggage" | "support";
  question: string;
  answer: string;
  /** false when the answer depends on a business policy not yet confirmed. */
  confirmed: boolean;
}
