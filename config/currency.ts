import type { CurrencyCode } from "@/types/catalog";

export interface CurrencyDefinition {
  code: CurrencyCode;
  name: string;
  symbol: string;
  /**
   * Indicative MAD → currency rate used for display conversion only.
   * Bookings are priced and charged in MAD; the backend will supply live
   * rates. TODO(business): confirm or replace with the backend feed.
   */
  rateFromMad: number;
}

export const currencies: CurrencyDefinition[] = [
  { code: "MAD", name: "Moroccan dirham", symbol: "MAD", rateFromMad: 1 },
  { code: "EUR", name: "Euro", symbol: "€", rateFromMad: 0.092 },
  { code: "GBP", name: "British pound", symbol: "£", rateFromMad: 0.079 },
  { code: "USD", name: "US dollar", symbol: "$", rateFromMad: 0.1 },
];

export const baseCurrency: CurrencyCode = "MAD";

export function getCurrency(code: CurrencyCode): CurrencyDefinition {
  return currencies.find((c) => c.code === code) ?? currencies[0];
}
