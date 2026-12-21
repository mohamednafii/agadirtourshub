/**
 * Booking search contracts.
 *
 * The homepage search builds one of these requests and hands it to
 * `lib/booking/search-client.ts`. The backend will accept the same payloads.
 */

import type { CurrencyCode, DurationRange, Pricing, Vehicle } from "./catalog";

export type ServiceTab = "transfers" | "excursions" | "activities";

/** Calendar date in the traveller's local time, formatted YYYY-MM-DD. */
export type ISODate = string;
/** 24h local time, formatted HH:mm. */
export type ISOTime = string;

export interface PartyComposition {
  adults: number;
  children: number;
}

export interface TransferSearchRequest {
  service: "transfer";
  pickupLocationId: string;
  dropoffLocationId: string;
  tripType: "one_way" | "round_trip";
  pickupDate: ISODate;
  pickupTime: ISOTime;
  /** Required when tripType is "round_trip". */
  returnDate?: ISODate;
  returnTime?: ISOTime;
  passengers: PartyComposition;
  currency: CurrencyCode;
  locale: string;
}

export interface ExcursionSearchRequest {
  service: "excursion";
  /** Either an experience id ("exp:…") or a destination id ("dst:…"). */
  query: string;
  date: ISODate;
  travelers: PartyComposition;
  currency: CurrencyCode;
  locale: string;
}

export interface ActivitySearchRequest {
  service: "activity";
  query: string;
  date: ISODate;
  participants: PartyComposition;
  currency: CurrencyCode;
  locale: string;
}

export type BookingSearchRequest = TransferSearchRequest | ExcursionSearchRequest | ActivitySearchRequest;

/** One bookable option returned by the backend. */
export interface SearchOffer {
  id: string;
  title: string;
  subtitle?: string;
  vehicleId?: Vehicle["id"];
  duration?: DurationRange;
  pricing: Pricing;
  /** Opaque token the backend uses to start checkout. */
  offerToken: string;
}

export type BookingSearchResult =
  | {
      status: "ok";
      request: BookingSearchRequest;
      offers: SearchOffer[];
      /** Server-generated id for analytics / resuming. */
      searchId: string;
    }
  | {
      /** Search API not connected yet (frontend-only phase). */
      status: "unavailable";
      request: BookingSearchRequest;
    }
  | {
      status: "error";
      request: BookingSearchRequest;
      message: string;
    };

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;
