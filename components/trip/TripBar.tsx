"use client";

import { Suspense, useEffect, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useTripPlan } from "@/hooks/useTripPlan";
import { partyLimit } from "@/lib/booking/trip-url";
import { cn } from "@/lib/cn";
import { planErrors } from "./TripFields";
import { TripTotal } from "./TripPrice";
import { REQUEST_ID, scrollToId, TRIP_PANEL_ID, type TripSubject } from "./subject";

/**
 * Phones and tablets: the price and the next step, pinned to the bottom of
 * the screen while neither the panel, the form nor the footer is in view.
 */
export function TripBar({ subject }: { subject: TripSubject }) {
  return (
    <Suspense>
      <Bar subject={subject} />
    </Suspense>
  );
}

function Bar({ subject }: { subject: TripSubject }) {
  const { t, shortDate } = useI18n();
  const [plan] = useTripPlan(partyLimit(subject.kind), subject.kind === "transfer");
  const [hidden, setHidden] = useState(true);
  const missing = planErrors(plan, t.trip);
  const ready = !missing.date && !missing.return;

  useEffect(() => {
    const targets = [document.getElementById(TRIP_PANEL_ID), document.getElementById(REQUEST_ID), document.querySelector("footer")].filter(
      (el): el is HTMLElement => el !== null,
    );
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setHidden(visible.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 bg-white px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-14px_rgb(17_17_17/0.3)] transition-transform duration-300 ease-out-soft lg:hidden",
        hidden && "translate-y-full",
      )}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <p className="text-[17px] font-medium leading-snug tabular-nums">
          <TripTotal pricing={subject.pricing} plan={plan} />
          {plan.date && <span className="block text-[13px] font-normal text-ink-muted">{shortDate(plan.date)}</span>}
        </p>
        <button
          type="button"
          onClick={() => scrollToId(ready ? REQUEST_ID : TRIP_PANEL_ID)}
          className="inline-flex h-12 shrink-0 items-center bg-brand px-6 text-[17px] font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          {ready ? t.trip.request : t.fields.chooseDate}
        </button>
      </div>
    </div>
  );
}
