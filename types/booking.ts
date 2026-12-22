/** Vocabulary of the booking search. */

export type ServiceTab = "transfers" | "excursions" | "activities";

/** Calendar date in the traveller's local time, formatted YYYY-MM-DD. */
export type ISODate = string;
/** 24h local time, formatted HH:mm. */
export type ISOTime = string;

export interface PartyComposition {
  adults: number;
  children: number;
}

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;
