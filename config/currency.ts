import type { CurrencyCode } from "@/types/catalog";

export interface CurrencyDefinition {
  code: CurrencyCode;
  symbol: string;
  /**
   * Indicative MAD → currency rate used for display conversion only.
   * Bookings are priced and charged in MAD; the backend will supply live
   * rates. TODO(business): confirm or replace with the backend feed.
   */
  rateFromMad: number;
}

export const currencies: CurrencyDefinition[] = [
  { code: "MAD", symbol: "MAD", rateFromMad: 1 },
  { code: "EUR", symbol: "€", rateFromMad: 0.092 },
  { code: "GBP", symbol: "£", rateFromMad: 0.079 },
  { code: "USD", symbol: "$", rateFromMad: 0.1 },
];

export const baseCurrency: CurrencyCode = "MAD";

export function getCurrency(code: CurrencyCode): CurrencyDefinition {
  return currencies.find((c) => c.code === code) ?? currencies[0];
}
