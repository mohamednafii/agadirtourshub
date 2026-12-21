"use client";

import { CalendarDays, ChevronDown, Clock } from "lucide-react";
import { useId } from "react";
import { useToday } from "@/hooks/useToday";
import { addDays, compareISODate, formatShortDate, timeSlots } from "@/lib/date";
import type { ISODate, ISOTime } from "@/types/booking";
import { Calendar } from "./Calendar";
import { FieldShell } from "./FieldShell";

const SLOTS = timeSlots(15);
const BOOKING_WINDOW_DAYS = 365;

interface DateSelectorProps {
  id: string;
  label: string;
  placeholder?: string;
  sheetTitle: string;
  value: ISODate | null;
  onChange: (date: ISODate) => void;
  /** Earliest selectable date; defaults to today. */
  min?: ISODate | null;
  rangeStart?: ISODate | null;
  time?: { value: ISOTime; onChange: (t: ISOTime) => void; label: string };
  error?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after a complete selection (to advance to the next field). */
  onComplete?: () => void;
  align?: "start" | "end";
  className?: string;
}

export function DateSelector({
  id,
  label,
  placeholder = "Add date",
  sheetTitle,
  value,
  onChange,
  min,
  rangeStart,
  time,
  error,
  open,
  onOpenChange,
  onComplete,
  align,
  className,
}: DateSelectorProps) {
  const today = useToday();
  const timeId = useId();
  const minDate = today && min && compareISODate(min, today) > 0 ? min : today;

  const display = value ? `${formatShortDate(value)}${time ? ` · ${time.value}` : ""}` : undefined;

  return (
    <FieldShell
      id={id}
      label={label}
      icon={CalendarDays}
      value={display}
      placeholder={placeholder}
      error={error}
      open={open}
      onOpenChange={onOpenChange}
      sheetTitle={sheetTitle}
      align={align}
      className={className}
      panelClassName="md:w-[348px]"
    >
      {today && minDate && (
        <div className="p-4">
          <Calendar
            key={minDate}
            value={value}
            min={minDate}
            max={addDays(today, BOOKING_WINDOW_DAYS)}
            rangeStart={rangeStart}
            today={today}
            onSelect={(d) => {
              onChange(d);
              if (!time) {
                onOpenChange(false);
                onComplete?.();
              }
            }}
          />

          {time && (
            <div className="mt-4 flex items-end gap-3 border-t border-line pt-4">
              <div className="min-w-0 flex-1">
                <label htmlFor={timeId} className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                  <Clock className="size-3.5" aria-hidden />
                  {time.label}
                </label>
                <div className="relative">
                  <select
                    id={timeId}
                    value={time.value}
                    onChange={(e) => time.onChange(e.target.value)}
                    className="h-12 w-full appearance-none rounded-md border border-line-strong bg-white pl-3 pr-9 text-base font-semibold tabular-nums text-ink focus:border-ocean-600 focus:outline-none focus:ring-1 focus:ring-ocean-600 md:h-11 md:text-[15px]"
                  >
                    {SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
                </div>
              </div>
              <button
                type="button"
                disabled={!value}
                onClick={() => {
                  onOpenChange(false);
                  onComplete?.();
                }}
                className="h-12 shrink-0 rounded-md bg-ocean-700 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-ocean-800 disabled:cursor-not-allowed disabled:bg-sand-200 disabled:text-ink-muted md:h-11"
              >
                Done
              </button>
            </div>
          )}
        </div>
      )}
    </FieldShell>
  );
}
