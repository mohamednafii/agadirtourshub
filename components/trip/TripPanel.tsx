"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useTripPlan } from "@/hooks/useTripPlan";
import { partyLimit, readPlan } from "@/lib/booking/trip-url";
import { planErrors, TripFields, type TripField } from "./TripFields";
import { TripPrice } from "./TripPrice";
import { REQUEST_ID, scrollToId, TRIP_PANEL_ID, type TripSubject } from "./subject";

/** Date, group and price next to the photo: the answer to "check dates". */
export function TripPanel({ subject }: { subject: TripSubject }) {
  return (
    <div id={TRIP_PANEL_ID} className="scroll-mt-20 bg-white lg:p-7 lg:shadow-[0_8px_28px_-12px_rgb(17_17_17/0.35)]">
      <Suspense fallback={<PanelView subject={subject} plan={EMPTY} onChange={() => {}} />}>
        <LivePanel subject={subject} />
      </Suspense>
    </div>
  );
}

const EMPTY = readPlan(new URLSearchParams(), null, 20);

function LivePanel({ subject }: { subject: TripSubject }) {
  const [plan, update] = useTripPlan(partyLimit(subject.kind), subject.kind === "transfer");
  return <PanelView subject={subject} plan={plan} onChange={update} />;
}

function PanelView({ subject, plan, onChange }: { subject: TripSubject; plan: ReturnType<typeof readPlan>; onChange: (patch: Partial<typeof plan>) => void }) {
  const { t, href } = useI18n();
  const [open, setOpen] = useState<TripField>(null);
  const missing = planErrors(plan, t.trip);
  const ready = !missing.date && !missing.return;
  return (
    <>
      <div className="pb-6">
        <TripPrice pricing={subject.pricing} plan={plan} />
      </div>
      <TripFields subject={subject} idPrefix="panel" plan={plan} onChange={onChange} open={open} onOpen={setOpen} />
      <button
        type="button"
        onClick={() => (ready ? scrollToId(REQUEST_ID) : setOpen(missing.date ? "date" : "return"))}
        className="mt-5 h-16 w-full bg-brand px-6 text-[17px] font-semibold text-white transition-colors hover:bg-brand-dark"
      >
        {!ready ? (missing.date ? t.fields.chooseDate : t.trip.chooseReturn) : subject.kind === "transfer" ? t.trip.requestTransfer : t.trip.requestDay}
      </button>
      <ul className="mt-5 space-y-2 text-[15px] leading-snug text-ink-muted">
        <li className="flex gap-2.5">
          <Check className="mt-px size-[18px] shrink-0 text-ink" strokeWidth={2} aria-hidden />
          <Link href={href("/cancellation-policy")} className="underline decoration-1 underline-offset-4 hover:decoration-2">
            {t.trip.freeUntil}
          </Link>
        </li>
        <li className="flex gap-2.5">
          <Check className="mt-px size-[18px] shrink-0 text-ink" strokeWidth={2} aria-hidden />
          {t.trip.nothingToPay}
        </li>
      </ul>
    </>
  );
}
