import { DEFAULT_PICKUP_ID } from "@/data/locations";
import type { ISODate, ISOTime, PartyComposition, ServiceTab } from "@/types/booking";

/** UI state of the three search forms (lifted into BookingSearchProvider). */

export interface TransferFormState {
  pickupId: string | null;
  dropoffId: string | null;
  tripType: "one_way" | "round_trip";
  pickupDate: ISODate | null;
  pickupTime: ISOTime;
  returnDate: ISODate | null;
  returnTime: ISOTime;
  passengers: PartyComposition;
}

export interface ExperienceFormState {
  /** "exp:<id>" or "dst:<id>" */
  query: string | null;
  date: ISODate | null;
  party: PartyComposition;
}

export interface SearchFormsState {
  tab: ServiceTab;
  transfer: TransferFormState;
  excursion: ExperienceFormState;
  activity: ExperienceFormState;
}

export const initialSearchState: SearchFormsState = {
  tab: "transfers",
  transfer: {
    pickupId: DEFAULT_PICKUP_ID,
    dropoffId: null,
    tripType: "one_way",
    pickupDate: null,
    pickupTime: "12:00",
    returnDate: null,
    returnTime: "12:00",
    passengers: { adults: 2, children: 0 },
  },
  excursion: { query: null, date: null, party: { adults: 2, children: 0 } },
  activity: { query: null, date: null, party: { adults: 2, children: 0 } },
};

export const PARTY_LIMITS = {
  transfers: { maxTotal: 16, label: "passengers" },
  excursions: { maxTotal: 20, label: "travellers" },
  activities: { maxTotal: 20, label: "participants" },
} as const;

export function partyTotal(p: PartyComposition) {
  return p.adults + p.children;
}
