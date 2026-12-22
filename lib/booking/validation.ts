import type { ClientDictionary } from "@/i18n/types";
import { compareISODate, isValidISODate } from "@/lib/date";
import { fill } from "@/lib/i18n";
import type { FieldErrors, ISODate } from "@/types/booking";
import { PARTY_LIMITS, partyTotal, type ExperienceFormState, type TransferFormState } from "./form-state";

export type TransferField = "pickup" | "dropoff" | "pickupDate" | "returnDate" | "passengers";
export type ExperienceField = "query" | "date" | "party";

type Messages = ClientDictionary["validation"];

export function validateTransfer(s: TransferFormState, today: ISODate, t: Messages): FieldErrors<TransferField> {
  const e: FieldErrors<TransferField> = {};
  if (!s.pickupId) e.pickup = t.pickup;
  if (!s.dropoffId) e.dropoff = t.destination;
  if (s.pickupId && s.dropoffId && s.pickupId === s.dropoffId) e.dropoff = t.samePlace;

  if (!s.pickupDate || !isValidISODate(s.pickupDate)) e.pickupDate = t.pickupDate;
  else if (compareISODate(s.pickupDate, today) < 0) e.pickupDate = t.pickupPast;

  if (s.tripType === "round_trip") {
    if (!s.returnDate || !isValidISODate(s.returnDate)) e.returnDate = t.returnDate;
    else if (s.pickupDate && compareISODate(s.returnDate, s.pickupDate) < 0) e.returnDate = t.returnBefore;
    else if (s.pickupDate && s.returnDate === s.pickupDate && s.returnTime <= s.pickupTime)
      e.returnDate = t.returnBefore;
  }

  const total = partyTotal(s.passengers);
  if (s.passengers.adults < 1) e.passengers = t.adult;
  else if (total > PARTY_LIMITS.transfers.maxTotal) e.passengers = fill(t.max, { n: PARTY_LIMITS.transfers.maxTotal });
  return e;
}

export function validateExperience(
  s: ExperienceFormState,
  today: ISODate,
  kind: "excursions" | "activities",
  t: Messages,
): FieldErrors<ExperienceField> {
  const e: FieldErrors<ExperienceField> = {};
  if (!s.query) e.query = kind === "excursions" ? t.excursion : t.activity;
  if (!s.date || !isValidISODate(s.date)) e.date = t.date;
  else if (compareISODate(s.date, today) < 0) e.date = t.datePast;
  if (s.party.adults < 1) e.party = t.adult;
  else if (partyTotal(s.party) > PARTY_LIMITS[kind].maxTotal) e.party = fill(t.max, { n: PARTY_LIMITS[kind].maxTotal });
  return e;
}

export const hasErrors = (e: object) => Object.keys(e).length > 0;
