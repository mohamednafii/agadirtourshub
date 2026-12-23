import { getCurrency } from "@/config/currency";
import { getLocaleDefinition, localePath, type Locale } from "@/config/i18n";
import type { ClientDictionary, Plural } from "@/i18n/types";
import { parseISODate } from "@/lib/date";
import type { ISODate, PartyComposition } from "@/types/booking";
import type { CurrencyCode, DurationRange, Pricing } from "@/types/catalog";

/**
 * Texts and formats of one language. Server components get it from getI18n()
 * (lib/i18n/server.ts), client components from useI18n()
 * (components/i18n/I18nProvider.tsx).
 */

export type Values = Record<string, string | number>;

/** fill("From {price}", { price: "300 MAD" }) */
export function fill(template: string, values: Values): string {
  return template.replace(/\{(\w+)\}/g, (hole, key: string) => (key in values ? String(values[key]) : hole));
}

export function createI18n<T extends ClientDictionary>(locale: Locale, t: T) {
  const { intl, dir } = getLocaleDefinition(locale);
  const plurals = new Intl.PluralRules(intl);
  const integer = new Intl.NumberFormat(intl, { maximumFractionDigits: 0, useGrouping: true });
  const date = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(intl, options);
    return (value: ISODate) => format.format(parseISODate(value));
  };

  /** Picks the right form of a counted noun: count(t.party.adult, 2) → "2 adults". */
  const count = (forms: Plural, n: number, values?: Values) => fill(forms[plurals.select(n)] ?? forms.other, { n, ...values });

  const minutes = (total: number) => {
    if (total < 60) return fill(t.units.minutes, { n: total });
    const h = Math.floor(total / 60);
    const m = total % 60;
    return m ? fill(t.units.hoursMinutes, { h, m }) : fill(t.units.hours, { h });
  };

  const duration = ({ minMinutes: min, maxMinutes: max }: DurationRange) => {
    const wholeHours = (m: number) => m >= 60 && m % 60 === 0;
    if (max && max !== min) {
      return wholeHours(min) && wholeHours(max) ? count(t.units.hourRange, max / 60, { a: min / 60, b: max / 60 }) : `${minutes(min)} – ${minutes(max)}`;
    }
    return wholeHours(min) ? count(t.units.hour, min / 60) : minutes(min);
  };

  const money = (amount: number, currency: CurrencyCode) =>
    currency === "MAD"
      ? `${integer.format(Math.round(amount))}\u00a0${t.units.mad}`
      : new Intl.NumberFormat(intl, { style: "currency", currency, currencyDisplay: "narrowSymbol", maximumFractionDigits: 0, useGrouping: true }).format(Math.round(amount));

  /** "per vehicle"; null while the business has not confirmed how the price applies. */
  const basis = (p: Pricing) => {
    if (p.basis === "per_vehicle") return t.price.perVehicle;
    if (!p.confirmed) return null;
    return p.basis === "per_person" ? t.price.perPerson : t.price.perGroup;
  };

  /** "From 1,000 MAD per vehicle", in MAD: for texts that every visitor reads the same (search results). */
  const priceText = (p: Pricing) => {
    const price = money(p.amount, p.currency);
    return [p.qualifier === "from" ? fill(t.price.from, { price }) : price, basis(p)].filter(Boolean).join(" ");
  };

  /** "3 travellers", or "2 adults · 1 child" as soon as there are children. */
  const party = (p: PartyComposition, noun: Plural) => (p.children ? `${count(t.party.adult, p.adults)} · ${count(t.party.child, p.children)}` : count(noun, p.adults));

  const weekday = (long: boolean) => {
    const name = new Intl.DateTimeFormat(intl, { weekday: long || locale !== "ar" ? "long" : "narrow" });
    // 1 January 2024 was a Monday.
    return Array.from({ length: 7 }, (_, i) => name.format(new Date(2024, 0, 1 + i)));
  };

  return {
    locale,
    dir,
    t,
    fill,
    count,
    minutes,
    duration,
    money,
    basis,
    priceText,
    party,
    shortDate: date({ weekday: "short", day: "numeric", month: "short" }),
    longDate: date({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    monthYear: (year: number, month: number) => new Intl.DateTimeFormat(intl, { month: "long", year: "numeric" }).format(new Date(year, month, 1)),
    /** Monday first: ["Mo", "Monday"]. */
    weekdays: () => {
      const short = weekday(false);
      return weekday(true).map((long, i) => ({ long, short: locale === "ar" ? short[i] : long.charAt(0).toUpperCase() + long.charAt(1) }));
    },
    /** Address of a page in this language: href("/contact") → "/fr/contact". */
    href: (path: string) => localePath(locale, path),
  };
}

export type I18n<T extends ClientDictionary = ClientDictionary> = ReturnType<typeof createI18n<T>>;

/** Converts a MAD amount for display. Bookings are charged in MAD. */
export function convertFromMad(amountMad: number, to: CurrencyCode): number {
  return amountMad * getCurrency(to).rateFromMad;
}
