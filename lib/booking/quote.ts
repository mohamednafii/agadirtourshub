import type { PartyComposition } from "@/types/booking";
import type { Pricing } from "@/types/catalog";
import { partyTotal } from "./form-state";

export interface Quote {
  /** What this group pays, in the currency of `pricing`. */
  total: number;
  /** The unit price and how many times it counts, e.g. 850 × 2 travellers. */
  unit: number;
  times: number;
  unitKind: "person" | "way" | null;
  /** false while the price is a "from" price or not confirmed by the business. */
  exact: boolean;
}

/** Price of a trip for a group. The team always confirms it before anything is booked. */
export function quote(pricing: Pricing, party: PartyComposition, roundTrip = false): Quote {
  const ways = roundTrip ? 2 : 1;
  const people = pricing.basis === "per_person" ? partyTotal(party) : 1;
  const times = people * ways;
  return {
    total: pricing.amount * times,
    unit: pricing.amount,
    times,
    unitKind: people > 1 ? "person" : ways > 1 ? "way" : null,
    exact: pricing.confirmed && pricing.qualifier === "fixed" && party.children === 0,
  };
}
