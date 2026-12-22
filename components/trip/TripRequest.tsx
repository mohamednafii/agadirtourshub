"use client";

import { Suspense, useState } from "react";
import { BookingRequestForm, type BookingRequestDraft } from "@/components/booking/BookingRequestForm";
import { useI18n } from "@/components/i18n/I18nProvider";
import { getLocation } from "@/data/locations";
import { useTripPlan } from "@/hooks/useTripPlan";
import { partyLimit, type TripPlan } from "@/lib/booking/trip-url";
import { planErrors, TripFields, type TripField } from "./TripFields";
import { TripPrice } from "./TripPrice";
import { REQUEST_ID, type TripSubject } from "./subject";

/** Places go out under their English name: the team reads every request in the same words. */
function draftOf(subject: TripSubject, plan: TripPlan, ready: boolean): BookingRequestDraft | null {
  if (!plan.date || !ready) return null;
  const common = { service_type: subject.kind, service_date: plan.date, ...plan.party };
  if (!subject.route) return { ...common, experience_code: subject.id, service_label: subject.title };
  return {
    ...common,
    service_time: plan.time,
    from_location_code: subject.route.fromId,
    to_location_code: subject.route.toId,
    pickup_location: getLocation(subject.route.fromId)?.name,
    dropoff_location: getLocation(subject.route.toId)?.name,
    trip_type: plan.roundTrip ? "round_trip" : "one_way",
    ...(plan.roundTrip && plan.returnDate ? { return_date: plan.returnDate, return_time: plan.returnTime } : {}),
  };
}

/** The booking request, on the page: the choice on the left, the traveller's details on the right. */
export function TripRequest({ subject }: { subject: TripSubject }) {
  const { t } = useI18n();
  return (
    <section id={REQUEST_ID} aria-labelledby="request-title" className="gutter scroll-mt-20 py-20 md:py-32 lg:pt-16">
      <Suspense fallback={<h2 id="request-title" className="type-title min-h-[620px]">{t.trip.sendTitle}</h2>}>
        <Request subject={subject} />
      </Suspense>
    </section>
  );
}

function Request({ subject }: { subject: TripSubject }) {
  const { t, longDate } = useI18n();
  const [plan, update] = useTripPlan(partyLimit(subject.kind), subject.kind === "transfer");
  const [open, setOpen] = useState<TripField>(null);
  const [attempted, setAttempted] = useState(false);
  const [sent, setSent] = useState(false);
  const errors = planErrors(plan, t.trip);

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-20 xl:gap-32">
      <div>
        <h2 id="request-title" className="type-title">
          {sent ? t.trip.sentTitle : t.trip.sendTitle}
        </h2>
        <p className="mt-6 text-[17px] font-medium leading-relaxed">
          {subject.title}
          {sent && plan.date && <span className="block text-ink-muted">{longDate(plan.date)}</span>}
        </p>
        {!sent && (
          <div className="mt-8">
            <TripFields
              subject={subject}
              idPrefix="request"
              plan={plan}
              onChange={update}
              open={open}
              onOpen={setOpen}
              errors={attempted ? errors : undefined}
            />
          </div>
        )}
        <div className="mt-8">
          <TripPrice pricing={subject.pricing} plan={plan} />
        </div>
      </div>
      <BookingRequestForm
        service={subject.kind}
        draft={draftOf(subject, plan, !errors.date && !errors.return)}
        onMissing={() => {
          setAttempted(true);
          setOpen(errors.date ? "date" : "return");
          document.getElementById(`request-${errors.date ? "date" : "return"}`)?.scrollIntoView({ block: "center" });
        }}
        onDone={() => setSent(true)}
      />
    </div>
  );
}
