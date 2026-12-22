"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { useCurrency } from "@/hooks/usePreferences";
import { cn } from "@/lib/cn";
import { convertFromMad } from "@/lib/i18n";
import type { Pricing } from "@/types/catalog";

/**
 * One-line price for cards: "From 1,000 MAD per vehicle", in the visitor's
 * currency. Other currencies are indicative: bookings are charged in MAD.
 */
export function InlinePrice({ pricing, className }: { pricing: Pricing | null; className?: string }) {
  const { t, fill, money, basis } = useI18n();
  const currency = useCurrency();
  if (!pricing) return <span className={className}>{t.price.onRequest}</span>;
  const converted = currency !== pricing.currency;
  const price = converted ? `≈ ${money(convertFromMad(pricing.amount, currency), currency)}` : money(pricing.amount, currency);
  const per = basis(pricing);
  return (
    <span className={cn("tabular-nums", className)} title={converted ? fill(t.price.charged, { price: money(pricing.amount, "MAD") }) : undefined}>
      {pricing.qualifier === "from" ? fill(t.price.from, { price }) : price}
      {per && ` ${per}`}
    </span>
  );
}
