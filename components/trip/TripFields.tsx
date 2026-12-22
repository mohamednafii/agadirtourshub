"use client";

import { DateSelector } from "@/components/booking/fields/DateSelector";
import { PassengerSelector } from "@/components/booking/fields/PassengerSelector";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { ClientDictionary } from "@/i18n/types";
import { cn } from "@/lib/cn";
import { partyLimit, type TripPlan } from "@/lib/booking/trip-url";
import type { TripSubject } from "./subject";

export type TripField = "date" | "return" | "party" | null;

const PARTY = {
  excursion: { label: "travellers", noun: "traveller" },
  activity: { label: "participants", noun: "participant" },
  transfer: { label: "passengers", noun: "passenger" },
} as const;

// The search fields sit side by side in the hero; here they are stacked boxes.
const box =
  "-mt-px border border-line-strong [&>button]:h-[72px] [&>button]:border-0 [&>button]:px-4 lg:[&>button]:h-[72px] lg:[&>button]:border-0 lg:[&>button]:px-4 [&>p]:px-4 [&>p]:pb-3 lg:[&>p]:static lg:[&>p]:bg-transparent lg:[&>p]:px-4 lg:[&>p]:py-0 lg:[&>p]:pb-3 lg:[&>p]:text-danger";

interface TripFieldsProps {
  subject: TripSubject;
  /** Makes the field ids unique: the panel and the request form both show them. */
  idPrefix: string;
  plan: TripPlan;
  onChange: (patch: Partial<TripPlan>) => void;
  open: TripField;
  onOpen: (field: TripField) => void;
  errors?: { date?: string; return?: string };
}

/** Date and group of a trip (plus times and the way back for transfers). */
export function TripFields({ subject, idPrefix, plan, onChange, open, onOpen, errors }: TripFieldsProps) {
  const transfer = subject.kind === "transfer";
  const { t } = useI18n();
  const { label, noun } = PARTY[subject.kind];
  const toggle = (field: Exclude<TripField, null>) => (isOpen: boolean) => {
    if (isOpen) onOpen(field);
    else if (open === field) onOpen(null);
  };

  return (
    <div>
      {transfer && (
        <fieldset className="mb-3 flex gap-5">
          <legend className="sr-only">{t.fields.tripType}</legend>
          {[false, true].map((roundTrip) => (
            <label
              key={String(roundTrip)}
              className={cn(
                "relative inline-flex h-10 cursor-pointer items-center text-[15px] font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink",
                plan.roundTrip === roundTrip ? "text-ink underline decoration-2 underline-offset-[6px]" : "text-ink-muted hover:text-ink",
              )}
            >
              <input
                type="radio"
                name={`${idPrefix}-type`}
                checked={plan.roundTrip === roundTrip}
                onChange={() => onChange({ roundTrip, returnDate: null })}
                className="sr-only"
              />
              {roundTrip ? t.fields.roundTrip : t.fields.oneWay}
            </label>
          ))}
        </fieldset>
      )}
      <DateSelector
        id={`${idPrefix}-date`}
        label={transfer ? t.fields.pickup : t.fields.date}
        placeholder={t.fields.chooseDate}
        sheetTitle={transfer ? t.fields.pickupTitle : t.fields.date}
        value={plan.date}
        onChange={(date) => onChange({ date })}
        time={transfer ? { value: plan.time, onChange: (time) => onChange({ time }), label: t.fields.pickupTime } : undefined}
        error={errors?.date}
        open={open === "date"}
        onOpenChange={toggle("date")}
        className={box}
      />
      {transfer && plan.roundTrip && (
        <DateSelector
          id={`${idPrefix}-return`}
          label={t.fields.return}
          placeholder={t.fields.chooseDate}
          sheetTitle={t.fields.returnTitle}
          value={plan.returnDate}
          min={plan.date}
          rangeStart={plan.date}
          onChange={(returnDate) => onChange({ returnDate })}
          time={{ value: plan.returnTime, onChange: (returnTime) => onChange({ returnTime }), label: t.fields.returnTime }}
          error={errors?.return}
          open={open === "return"}
          onOpenChange={toggle("return")}
          className={box}
        />
      )}
      <PassengerSelector
        id={`${idPrefix}-party`}
        label={t.party[label]}
        sheetTitle={t.party[label]}
        noun={t.party[noun]}
        value={plan.party}
        onChange={(party) => onChange({ party })}
        maxTotal={partyLimit(subject.kind)}
        open={open === "party"}
        onOpenChange={toggle("party")}
        align="start"
        className={box}
      />
    </div>
  );
}

/** What is missing before a request can be sent. */
export function planErrors(plan: TripPlan, t: ClientDictionary["trip"]): { date?: string; return?: string } {
  if (!plan.date) return { date: t.dateFirst };
  if (plan.roundTrip && !plan.returnDate) return { return: t.returnFirst };
  if (plan.roundTrip && plan.returnDate === plan.date && plan.returnTime <= plan.time) return { return: t.returnAfter };
  return {};
}
