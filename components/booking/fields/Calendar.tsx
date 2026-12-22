"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { cn } from "@/lib/cn";
import { addDays, addMonths, compareISODate, monthMatrix, parseISODate } from "@/lib/date";
import type { ISODate } from "@/types/booking";

interface CalendarProps {
  value: ISODate | null;
  onSelect: (date: ISODate) => void;
  min: ISODate;
  max: ISODate;
  /** Highlight a related date (e.g. pickup date when choosing a return). */
  rangeStart?: ISODate | null;
  today: ISODate;
}

/** Month calendar following the WAI-ARIA date-picker grid pattern. */
export function Calendar({ value, onSelect, min, max, rangeStart, today }: CalendarProps) {
  const { t, dir, longDate, monthYear, weekdays } = useI18n();
  const initial = value ?? (rangeStart && compareISODate(rangeStart, min) >= 0 ? rangeStart : min);
  const [focused, setFocused] = useState<ISODate>(initial);
  const [view, setView] = useState(() => {
    const d = parseISODate(initial);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const gridRef = useRef<HTMLTableElement>(null);
  const keyboardNav = useRef(false);

  const cells = monthMatrix(view.year, view.month);
  const minView = parseISODate(min);
  const maxView = parseISODate(max);
  const canPrev = view.year > minView.getFullYear() || (view.year === minView.getFullYear() && view.month > minView.getMonth());
  const canNext = view.year < maxView.getFullYear() || (view.year === maxView.getFullYear() && view.month < maxView.getMonth());

  const disabled = (d: ISODate) => compareISODate(d, min) < 0 || compareISODate(d, max) > 0;

  // Keep keyboard focus on the focused day after navigation.
  useEffect(() => {
    if (!keyboardNav.current) return;
    keyboardNav.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused, view]);

  const moveFocus = (next: ISODate) => {
    if (compareISODate(next, min) < 0) next = min;
    if (compareISODate(next, max) > 0) next = max;
    keyboardNav.current = true;
    setFocused(next);
    const d = parseISODate(next);
    if (d.getFullYear() !== view.year || d.getMonth() !== view.month) setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, date: ISODate) => {
    const weekday = (parseISODate(date).getDay() + 6) % 7;
    // The next day is on the left when the page reads from right to left.
    const right = dir === "rtl" ? -1 : 1;
    const map: Record<string, () => ISODate> = {
      ArrowLeft: () => addDays(date, -right),
      ArrowRight: () => addDays(date, right),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -weekday),
      End: () => addDays(date, 6 - weekday),
      PageUp: () => addDays(date, -30),
      PageDown: () => addDays(date, 30),
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      moveFocus(fn());
    }
  };

  const goMonth = (delta: number) => {
    const next = addMonths(view.year, view.month, delta);
    setView(next);
  };

  const headingId = `cal-${view.year}-${view.month}`;
  // The tabbable day: focused if visible & enabled, otherwise first enabled day in view.
  const visibleEnabled = cells.filter((c): c is ISODate => !!c && !disabled(c));
  const tabbable = visibleEnabled.includes(focused) ? focused : visibleEnabled[0];

  return (
    <div className="select-none">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => goMonth(-1)}
          disabled={!canPrev}
          aria-label={t.fields.previousMonth}
          className="inline-flex size-10 items-center justify-center rounded-full text-ocean-900 hover:bg-sand-100 disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden />
        </button>
        <p id={headingId} aria-live="polite" className="text-[17px] font-medium first-letter:uppercase">
          {monthYear(view.year, view.month)}
        </p>
        <button
          type="button"
          onClick={() => goMonth(1)}
          disabled={!canNext}
          aria-label={t.fields.nextMonth}
          className="inline-flex size-10 items-center justify-center rounded-full text-ocean-900 hover:bg-sand-100 disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRight className="size-5 rtl:rotate-180" aria-hidden />
        </button>
      </div>

      <table ref={gridRef} role="grid" aria-labelledby={headingId} className="w-full border-collapse">
        <thead>
          <tr>
            {weekdays().map((w) => (
              <th key={w.long} scope="col" abbr={w.long} className="pb-1.5 text-center text-xs font-medium text-ink-muted">
                {w.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <tr key={row}>
              {cells.slice(row * 7, row * 7 + 7).map((date, i) => {
                if (!date) return <td key={`e${i}`} className="p-0.5" />;
                const isDisabled = disabled(date);
                const isSelected = date === value;
                const isToday = date === today;
                const inRange =
                  rangeStart && value && compareISODate(date, rangeStart) > 0 && compareISODate(date, value) < 0;
                const isRangeStart = date === rangeStart;
                return (
                  <td key={date} className="p-0.5 text-center" role="gridcell" aria-selected={isSelected || undefined}>
                    <button
                      type="button"
                      data-date={date}
                      tabIndex={date === tabbable ? 0 : -1}
                      disabled={isDisabled}
                      aria-label={`${longDate(date)}${isToday ? ` (${t.fields.today})` : ""}`}
                      aria-pressed={isSelected}
                      onClick={() => onSelect(date)}
                      onKeyDown={(e) => onKeyDown(e, date)}
                      onFocus={() => setFocused(date)}
                      className={cn(
                        "relative mx-auto flex size-11 items-center justify-center rounded-md text-[15px] tabular-nums transition-colors md:size-10 md:text-sm",
                        isDisabled && "cursor-not-allowed text-ink-subtle/60 line-through decoration-ink-subtle/40",
                        !isDisabled && !isSelected && "text-ink hover:bg-ocean-50",
                        inRange && "bg-ocean-50",
                        isRangeStart && !isSelected && "ring-1 ring-inset ring-ocean-200 bg-ocean-50",
                        isSelected && "bg-ocean-700 font-semibold text-white hover:bg-ocean-700",
                      )}
                    >
                      {parseISODate(date).getDate()}
                      {isToday && (
                        <span
                          aria-hidden
                          className={cn("absolute bottom-1.5 size-1 rounded-full", isSelected ? "bg-white" : "bg-brand")}
                        />
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
