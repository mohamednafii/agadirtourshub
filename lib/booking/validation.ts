import { compareISODate, isValidISODate } from "@/lib/date";
import type { FieldErrors, ISODate } from "@/types/booking";
import { PARTY_LIMITS, partyTotal, type ExperienceFormState, type TransferFormState } from "./form-state";

export type TransferField = "pickup" | "dropoff" | "pickupDate" | "returnDate" | "passengers";
export type ExperienceField = "query" | "date" | "party";

export function validateTransfer(s: TransferFormState, today: ISODate): FieldErrors<TransferField> {
  const e: FieldErrors<TransferField> = {};
  if (!s.pickupId) e.pickup = "Choose a pickup location";
  if (!s.dropoffId) e.dropoff = "Choose a destination";
  if (s.pickupId && s.dropoffId && s.pickupId === s.dropoffId) e.dropoff = "Pickup and destination must be different";

  if (!s.pickupDate || !isValidISODate(s.pickupDate)) e.pickupDate = "Choose a pickup date";
  else if (compareISODate(s.pickupDate, today) < 0) e.pickupDate = "Pickup date can’t be in the past";

  if (s.tripType === "round_trip") {
    if (!s.returnDate || !isValidISODate(s.returnDate)) e.returnDate = "Choose a return date";
    else if (s.pickupDate && compareISODate(s.returnDate, s.pickupDate) < 0) e.returnDate = "Return must be after pickup";
    else if (s.pickupDate && s.returnDate === s.pickupDate && s.returnTime <= s.pickupTime)
      e.returnDate = "Return time must be after pickup time";
  }

  const total = partyTotal(s.passengers);
  if (s.passengers.adults < 1) e.passengers = "At least one adult is required";
  else if (total > PARTY_LIMITS.transfers.maxTotal) e.passengers = `Maximum ${PARTY_LIMITS.transfers.maxTotal} passengers per booking`;
  return e;
}

export function validateExperience(
  s: ExperienceFormState,
  today: ISODate,
  kind: "excursions" | "activities",
): FieldErrors<ExperienceField> {
  const e: FieldErrors<ExperienceField> = {};
  if (!s.query) e.query = kind === "excursions" ? "Choose a destination or excursion" : "Choose an activity or destination";
  if (!s.date || !isValidISODate(s.date)) e.date = "Choose a date";
  else if (compareISODate(s.date, today) < 0) e.date = "Date can’t be in the past";
  if (s.party.adults < 1) e.party = "At least one adult is required";
  else if (partyTotal(s.party) > PARTY_LIMITS[kind].maxTotal) e.party = `Maximum ${PARTY_LIMITS[kind].maxTotal} per booking`;
  return e;
}

export const hasErrors = (e: object) => Object.keys(e).length > 0;
