"use client";

import { Minus, Plus } from "lucide-react";
import { useId } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { Plural } from "@/i18n/types";
import { cn } from "@/lib/cn";
import type { PartyComposition } from "@/types/booking";
import { FieldShell } from "./FieldShell";

interface PassengerSelectorProps {
  id: string;
  label: string;
  sheetTitle: string;
  /** Counted noun of the summary, e.g. "2 passengers". */
  noun: Plural;
  value: PartyComposition;
  onChange: (value: PartyComposition) => void;
  maxTotal: number;
  hint?: string;
  error?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  align?: "start" | "end";
  className?: string;
}

export function PassengerSelector({
  id,
  label,
  sheetTitle,
  noun,
  value,
  onChange,
  maxTotal,
  hint,
  error,
  open,
  onOpenChange,
  align = "end",
  className,
}: PassengerSelectorProps) {
  const { t, fill, party } = useI18n();
  const total = value.adults + value.children;
  const atMax = total >= maxTotal;
  const statusId = useId();

  return (
    <FieldShell
      id={id}
      label={label}
      value={party(value, noun)}
      placeholder={t.fields.addTravellers}
      error={error}
      open={open}
      onOpenChange={onOpenChange}
      sheetTitle={sheetTitle}
      align={align}
      className={className}
      panelClassName="md:w-[340px]"
    >
      <div className="p-4 md:p-5">
        <Counter
          label={t.party.adults}
          description={t.party.adultsAge}
          addLabel={t.party.addAdult}
          removeLabel={t.party.removeAdult}
          value={value.adults}
          min={1}
          canIncrement={!atMax}
          onChange={(adults) => onChange({ ...value, adults })}
          autoFocus
        />
        <div className="my-3 h-px bg-line" />
        <Counter
          label={t.party.children}
          description={t.party.childrenAge}
          addLabel={t.party.addChild}
          removeLabel={t.party.removeChild}
          value={value.children}
          min={0}
          canIncrement={!atMax}
          onChange={(children) => onChange({ ...value, children })}
        />
        <p id={statusId} aria-live="polite" className="mt-4 text-[13px] leading-5 text-ink-muted">
          {atMax ? fill(t.party.max, { n: maxTotal }) : hint}
        </p>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="mt-4 h-12 w-full bg-ink text-[15px] font-medium text-white transition-colors hover:bg-ocean-800 md:h-11"
        >
          {t.fields.done}
        </button>
      </div>
    </FieldShell>
  );
}

function Counter({
  label,
  description,
  addLabel,
  removeLabel,
  value,
  min,
  canIncrement,
  onChange,
  autoFocus,
}: {
  label: string;
  description: string;
  addLabel: string;
  removeLabel: string;
  value: number;
  min: number;
  canIncrement: boolean;
  onChange: (v: number) => void;
  autoFocus?: boolean;
}) {
  const labelId = useId();
  const btn =
    "inline-flex size-11 items-center justify-center rounded-full border border-line-strong text-ocean-800 transition-colors hover:border-ocean-600 hover:bg-ocean-50 disabled:cursor-not-allowed disabled:border-line disabled:text-ink-subtle/50 disabled:hover:bg-transparent md:size-10";
  return (
    <div role="group" aria-labelledby={labelId} className="flex items-center justify-between gap-4">
      <div>
        <p id={labelId} className="text-[15px] font-semibold text-ink">
          {label}
        </p>
        <p className="text-[13px] text-ink-muted">{description}</p>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className={btn}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          aria-label={removeLabel}
          data-autofocus={autoFocus ? true : undefined}
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <output aria-live="polite" className={cn("w-6 text-center text-base font-semibold tabular-nums text-ink")}>
          {value}
        </output>
        <button
          type="button"
          className={btn}
          disabled={!canIncrement}
          onClick={() => onChange(value + 1)}
          aria-label={addLabel}
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
