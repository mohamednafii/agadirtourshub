"use client";

import { useSearchParams } from "next/navigation";
import { planQuery, readPlan, type TripPlan } from "@/lib/booking/trip-url";
import { useToday } from "./useToday";

/**
 * The traveller's date and group on a trip page. The address bar holds them,
 * so every component using this hook stays in step. Needs a <Suspense>
 * parent: the page itself is prerendered without them.
 */
export function useTripPlan(maxParty: number, transfer = false): [TripPlan, (patch: Partial<TripPlan>) => void] {
  const plan = readPlan(useSearchParams(), useToday(), maxParty);
  const update = (patch: Partial<TripPlan>) => {
    // From the address, not from `plan`: two updates can come before a render.
    const next = { ...readPlan(new URLSearchParams(window.location.search), null, maxParty), ...patch };
    if (next.returnDate && next.date && next.returnDate < next.date) next.returnDate = null;
    window.history.replaceState(null, "", `?${planQuery(next, transfer)}`);
  };
  return [plan, update];
}
