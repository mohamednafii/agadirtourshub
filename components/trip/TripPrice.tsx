"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { useCurrency } from "@/hooks/usePreferences";
import { quote } from "@/lib/booking/quote";
import type { TripPlan } from "@/lib/booking/trip-url";
import { convertFromMad } from "@/lib/i18n";
import type { Pricing } from "@/types/catalog";

function useMoney(pricing: Pricing | null) {
  const { money } = useI18n();
  const currency = useCurrency();
  return (amount: number) => {
    if (!pricing || currency === pricing.currency) return money(amount, currency);
    return `≈ ${money(convertFromMad(amount, currency), currency)}`;
  };
}

/** The total for this group, and how it is made up. */
export function TripPrice({ pricing, plan }: { pricing: Pricing | null; plan: TripPlan }) {
  const { t, fill, count } = useI18n();
  const money = useMoney(pricing);
  if (!pricing) {
    return (
      <div>
        <p className="type-heading">{t.price.onRequest}</p>
        <p className="mt-2 text-[15px] leading-6 text-ink-muted">{t.price.onRequestNote}</p>
      </div>
    );
  }
  const q = quote(pricing, plan.party, plan.roundTrip);
  const people = plan.party.adults + plan.party.children;
  const detail =
    q.unitKind === "person"
      ? `${money(q.unit)} × ${count(t.party.person, people)}`
      : q.unitKind === "way"
        ? fill(t.price.eachWay, { price: money(q.unit) })
        : pricing.basis === "per_vehicle"
          ? t.price.vehicle
          : pricing.basis === "per_group"
            ? t.price.group
            : t.price.onePerson;

  return (
    <div>
      <p className="flex items-baseline justify-between gap-4" aria-live="polite">
        <span className="text-[17px] font-medium">{q.exact ? t.price.total : t.price.estimate}</span>
        <span className="text-[2.125rem] font-medium leading-none tracking-[-0.03em] tabular-nums [font-stretch:85%]">{money(q.total)}</span>
      </p>
      <p className="mt-2.5 text-[15px] leading-6 text-ink-muted">
        {detail}.{!q.exact && ` ${t.price.confirmNote}`}
        {plan.party.children > 0 && pricing.basis === "per_person" && ` ${t.price.childrenNote}`}
      </p>
    </div>
  );
}

/** One line for the bar on phones. */
export function TripTotal({ pricing, plan }: { pricing: Pricing | null; plan: TripPlan }) {
  const { t } = useI18n();
  const money = useMoney(pricing);
  if (!pricing) return <>{t.price.onRequest}</>;
  return <>{money(quote(pricing, plan.party, plan.roundTrip).total)}</>;
}
