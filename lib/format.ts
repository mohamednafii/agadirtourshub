import { getCurrency } from "@/config/currency";
import type { CurrencyCode, DurationRange, Pricing } from "@/types/catalog";

export function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} h ${m}` : `${h} h`;
}

export function formatDuration(d: DurationRange): string {
  if (d.maxMinutes && d.maxMinutes !== d.minMinutes) {
    const sameUnit = d.minMinutes >= 60 && d.minMinutes % 60 === 0 && d.maxMinutes % 60 === 0;
    return sameUnit ? `${d.minMinutes / 60}–${d.maxMinutes / 60} hours` : `${formatMinutes(d.minMinutes)}–${formatMinutes(d.maxMinutes)}`;
  }
  if (d.minMinutes >= 60 && d.minMinutes % 60 === 0) {
    const h = d.minMinutes / 60;
    return `${h} ${h === 1 ? "hour" : "hours"}`;
  }
  return formatMinutes(d.minMinutes);
}

/** Convert a MAD amount for display. Bookings are charged in MAD. */
export function convertFromMad(amountMad: number, to: CurrencyCode): number {
  return amountMad * getCurrency(to).rateFromMad;
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  if (currency === "MAD") {
    return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(amount))} MAD`;
  }
  return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 0 }).format(Math.round(amount));
}

export function priceBasisLabel(p: Pricing): string | null {
  if (p.basis === "per_vehicle") return "per vehicle";
  if (!p.confirmed) return null; // don't assert unconfirmed bases
  return p.basis === "per_person" ? "per person" : "per group";
}
