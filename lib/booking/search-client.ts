/**
 * Search API boundary.
 *
 * Builds typed request payloads from form state and sends them to the booking
 * backend once `NEXT_PUBLIC_BOOKING_API_URL` is configured. Until then it
 * returns `{ status: "unavailable" }` — no fake availability or prices.
 *
 * Expected backend contract (proposal):
 *   POST {BOOKING_API_URL}/search/{transfers|excursions|activities}
 *   body: TransferSearchRequest | ExcursionSearchRequest | ActivitySearchRequest
 *   200 → { searchId: string, offers: SearchOffer[] }
 */

import { siteConfig } from "@/config/site";
import type {
  ActivitySearchRequest,
  BookingSearchRequest,
  BookingSearchResult,
  ExcursionSearchRequest,
  SearchOffer,
  TransferSearchRequest,
} from "@/types/booking";
import type { CurrencyCode } from "@/types/catalog";
import type { ExperienceFormState, TransferFormState } from "./form-state";

interface RequestContext {
  currency: CurrencyCode;
  locale: string;
}

/** Call only after validation succeeded. */
export function buildTransferRequest(s: TransferFormState, ctx: RequestContext): TransferSearchRequest {
  const roundTrip = s.tripType === "round_trip";
  return {
    service: "transfer",
    pickupLocationId: s.pickupId!,
    dropoffLocationId: s.dropoffId!,
    tripType: s.tripType,
    pickupDate: s.pickupDate!,
    pickupTime: s.pickupTime,
    ...(roundTrip ? { returnDate: s.returnDate!, returnTime: s.returnTime } : {}),
    passengers: { ...s.passengers },
    currency: ctx.currency,
    locale: ctx.locale,
  };
}

export function buildExcursionRequest(s: ExperienceFormState, ctx: RequestContext): ExcursionSearchRequest {
  return { service: "excursion", query: s.query!, date: s.date!, travelers: { ...s.party }, currency: ctx.currency, locale: ctx.locale };
}

export function buildActivityRequest(s: ExperienceFormState, ctx: RequestContext): ActivitySearchRequest {
  return { service: "activity", query: s.query!, date: s.date!, participants: { ...s.party }, currency: ctx.currency, locale: ctx.locale };
}

const ENDPOINT: Record<BookingSearchRequest["service"], string> = {
  transfer: "transfers",
  excursion: "excursions",
  activity: "activities",
};

export async function submitSearch(request: BookingSearchRequest, signal?: AbortSignal): Promise<BookingSearchResult> {
  const base = siteConfig.bookingApiUrl;
  if (!base) return { status: "unavailable", request };

  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/search/${ENDPOINT[request.service]}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(request),
      signal,
    });
    if (!res.ok) return { status: "error", request, message: `Search failed (${res.status})` };
    const data = (await res.json()) as { searchId: string; offers: SearchOffer[] };
    return { status: "ok", request, searchId: data.searchId, offers: data.offers ?? [] };
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    return { status: "error", request, message: "We couldn’t reach the booking service. Please try again." };
  }
}
