"use client";

import { useCurrency } from "@/hooks/usePreferences";
import { cn } from "@/lib/cn";
import { convertFromMad, formatMoney, priceBasisLabel } from "@/lib/format";
import type { Pricing } from "@/types/catalog";

interface PriceProps {
  pricing: Pricing;
  size?: "sm" | "md" | "lg";
  /** Stack the "From" label above the amount. */
  stacked?: boolean;
  className?: string;
  tone?: "default" | "inverse";
}

const SIZE = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-2xl",
};

/**
 * Displays a price in the visitor's chosen currency. Non-MAD amounts are
 * indicative conversions (bookings are charged in MAD).
 */
export function Price({ pricing, size = "md", stacked, className, tone = "default" }: PriceProps) {
  const currency = useCurrency();
  const converted = currency === pricing.currency ? pricing.amount : convertFromMad(pricing.amount, currency);
  const approx = currency !== pricing.currency;
  const basis = priceBasisLabel(pricing);
  const muted = tone === "inverse" ? "text-white/75" : "text-ink-muted";

  return (
    <p className={cn("leading-tight", className)}>
      {pricing.qualifier === "from" && (
        <span className={cn("text-[13px]", muted, stacked ? "block" : "mr-1")}>From</span>
      )}
      <span
        className={cn("whitespace-nowrap font-display font-bold tabular-nums", SIZE[size], tone === "inverse" ? "text-white" : "text-ocean-900")}
        title={approx ? `Indicative conversion of ${formatMoney(pricing.amount, "MAD")}. Charged in MAD.` : undefined}
      >
        {approx && "≈ "}
        {formatMoney(converted, currency)}
      </span>
      {basis && (
        <>
          {" "}
          <span className={cn("whitespace-nowrap text-[13px]", muted)}>{basis}</span>
        </>
      )}
    </p>
  );
}
