"use client";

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
  const { t } = useI18n();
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
      <p className="mt-3 text-center text-[13px] text-ink-muted">{t.trip.nothingToPay}</p>
    </>
  );
}
