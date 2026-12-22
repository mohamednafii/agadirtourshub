import { locations } from "@/data/locations";
import { experienceHref, getExperience, type Catalog } from "@/lib/catalog";
import { isValidISODate } from "@/lib/date";
import type { ISODate, ISOTime, PartyComposition } from "@/types/booking";
import { PARTY_LIMITS, partyTotal, type ExperienceFormState, type TransferFormState } from "./form-state";

/**
 * Where a search leads: the trip's own page, with the traveller's choices in
 * the address (`?date=2026-12-25&adults=2`). The page reads them back from
 * there, so a priced day can be reloaded, bookmarked or sent to a friend.
 * Addresses here have no language prefix: `href` (lib/i18n) adds it.
 */

export interface TripPlan {
  date: ISODate | null;
  time: ISOTime;
  party: PartyComposition;
  roundTrip: boolean;
  returnDate: ISODate | null;
  returnTime: ISOTime;
}

const DEFAULT_TIME = "12:00";

const isTime = (v: string | null): v is ISOTime => /^([01]\d|2[0-3]):[0-5]\d$/.test(v ?? "");
const count = (v: string | null, fallback: number) => (v !== null && /^\d{1,2}$/.test(v) ? Number(v) : fallback);

/** Reads a plan from an address. Anything missing, invalid or in the past is ignored. */
export function readPlan(q: Pick<URLSearchParams, "get" | "has">, today: ISODate | null, maxParty: number): TripPlan {
  const day = (key: string, min: ISODate | null) => {
    const v = q.get(key);
    return isValidISODate(v) && (!min || v >= min) ? v : null;
  };
  const party = { adults: Math.max(1, count(q.get("adults"), 2)), children: count(q.get("children"), 0) };
  const date = day("date", today);
  const returnDate = day("return", date ?? today);
  return {
    date,
    time: isTime(q.get("time")) ? q.get("time")! : DEFAULT_TIME,
    party: partyTotal(party) <= maxParty ? party : { adults: 2, children: 0 },
    roundTrip: q.has("return"),
    returnDate,
    returnTime: isTime(q.get("returnTime")) ? q.get("returnTime")! : DEFAULT_TIME,
  };
}

/** The reverse of readPlan. `transfer` adds the times and the return trip. */
export function planQuery(p: TripPlan, transfer = false): string {
  const q = new URLSearchParams();
  if (p.date) q.set("date", p.date);
  if (transfer && p.date) q.set("time", p.time);
  q.set("adults", String(p.party.adults));
  if (p.party.children) q.set("children", String(p.party.children));
  if (transfer && p.roundTrip) {
    q.set("return", p.returnDate ?? "");
    if (p.returnDate) q.set("returnTime", p.returnTime);
  }
  return q.toString();
}

export function experienceSearchHref(catalog: Catalog, s: ExperienceFormState): string | null {
  const e = s.query ? getExperience(catalog, s.query.replace(/^exp:/, "")) : undefined;
  if (!e) return null;
  const plan: TripPlan = { date: s.date, time: DEFAULT_TIME, party: s.party, roundTrip: false, returnDate: null, returnTime: DEFAULT_TIME };
  return `${experienceHref(e)}?${planQuery(plan)}`;
}

/** Listed routes have a short address; any other pair is "<from>-to-<to>". */
export function transferPath(catalog: Catalog, fromId: string, toId: string): string {
  const listed = catalog.transfers.find((t) => t.fromLocationId === fromId && t.toLocationId === toId);
  return `/transfers/${listed?.slug ?? `${fromId}-to-${toId}`}`;
}

export function transferSearchHref(catalog: Catalog, s: TransferFormState): string {
  const plan: TripPlan = {
    date: s.pickupDate,
    time: s.pickupTime,
    party: s.passengers,
    roundTrip: s.tripType === "round_trip",
    returnDate: s.returnDate,
    returnTime: s.returnTime,
  };
  return `${transferPath(catalog, s.pickupId!, s.dropoffId!)}?${planQuery(plan, true)}`;
}

/** The two places of a "<from>-to-<to>" address. */
export function parsePair(slug: string): { fromId: string; toId: string } | null {
  for (const a of locations) {
    if (!slug.startsWith(`${a.id}-to-`)) continue;
    const toId = slug.slice(a.id.length + 4);
    if (toId !== a.id && locations.some((l) => l.id === toId)) return { fromId: a.id, toId };
  }
  return null;
}

export const partyLimit = (type: "excursion" | "activity" | "transfer") =>
  PARTY_LIMITS[type === "excursion" ? "excursions" : type === "activity" ? "activities" : "transfers"].maxTotal;
