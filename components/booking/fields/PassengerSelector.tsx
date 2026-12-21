"use client";

import { Minus, Plus, UsersRound } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/cn";
import type { PartyComposition } from "@/types/booking";
import { FieldShell } from "./FieldShell";

interface PassengerSelectorProps {
  id: string;
  label: string;
  sheetTitle: string;
  /** Noun used in the summary, e.g. "passenger". */
  noun: { one: string; other: string };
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

export function summariseParty(p: PartyComposition, noun: { one: string; other: string }) {
  const total = p.adults + p.children;
  if (p.children === 0) return `${total} ${total === 1 ? noun.one : noun.other}`;
  return `${p.adults} ${p.adults === 1 ? "adult" : "adults"} · ${p.children} ${p.children === 1 ? "child" : "children"}`;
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
  const total = value.adults + value.children;
  const atMax = total >= maxTotal;
  const statusId = useId();

  return (
    <FieldShell
      id={id}
      label={label}
      icon={UsersRound}
      value={summariseParty(value, noun)}
      placeholder="Add travellers"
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
          label="Adults"
          description="Age 12 and over"
          value={value.adults}
          min={1}
          canIncrement={!atMax}
          onChange={(adults) => onChange({ ...value, adults })}
          autoFocus
        />
        <div className="my-3 h-px bg-line" />
        <Counter
          label="Children"
          description="Age 0 to 11"
          value={value.children}
          min={0}
          canIncrement={!atMax}
          onChange={(children) => onChange({ ...value, children })}
        />
        <p id={statusId} aria-live="polite" className="mt-4 text-[13px] leading-5 text-ink-muted">
          {atMax ? `Maximum of ${maxTotal} per booking. For larger groups, contact our team.` : hint}
        </p>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          className="mt-4 h-12 w-full rounded-md bg-ocean-700 text-[15px] font-semibold text-white transition-colors hover:bg-ocean-800 md:h-11"
        >
          Done
        </button>
      </div>
    </FieldShell>
  );
}

function Counter({
  label,
  description,
  value,
  min,
  canIncrement,
  onChange,
  autoFocus,
}: {
  label: string;
  description: string;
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
          aria-label={`Remove one ${label === "Adults" ? "adult" : "child"}`}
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
          aria-label={`Add one ${label === "Adults" ? "adult" : "child"}`}
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
