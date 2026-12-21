"use client";

import { ArrowUpDown, CircleDot, MapPin } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { PARTY_LIMITS } from "@/lib/booking/form-state";
import { locationGroups } from "@/lib/booking/search-options";
import { hasErrors, validateTransfer, type TransferField } from "@/lib/booking/validation";
import { cn } from "@/lib/cn";
import { compareISODate } from "@/lib/date";
import { useToday } from "@/hooks/useToday";
import type { FieldErrors } from "@/types/booking";
import { useBookingSearch } from "./BookingSearchProvider";
import { DateSelector } from "./fields/DateSelector";
import { LocationSelector } from "./fields/LocationSelector";
import { PassengerSelector } from "./fields/PassengerSelector";
import { FIELDS_BAR, GLASS, SearchButton, ValidationSummary } from "./SearchFormParts";

type OpenField = "pickup" | "dropoff" | "pickupDate" | "returnDate" | "passengers" | null;

const FIELD_IDS: Record<TransferField, string> = {
  pickup: "transfer-pickup",
  dropoff: "transfer-dropoff",
  pickupDate: "transfer-date",
  returnDate: "transfer-return",
  passengers: "transfer-passengers",
};

export function TransferSearchForm({ onSearch, pending }: { onSearch: () => void; pending: boolean }) {
  const { state, updateTransfer, swapLocations } = useBookingSearch();
  const s = state.transfer;
  const today = useToday();
  const [open, setOpen] = useState<OpenField>(null);
  const [attempted, setAttempted] = useState(false);
  const roundTrip = s.tripType === "round_trip";

  const errors: FieldErrors<TransferField> = attempted && today ? validateTransfer(s, today) : {};

  // Keep the return date consistent with the pickup date.
  useEffect(() => {
    if (s.returnDate && s.pickupDate && compareISODate(s.returnDate, s.pickupDate) < 0) updateTransfer({ returnDate: null });
  }, [s.pickupDate, s.returnDate, updateTransfer]);

  const setOpenFor = (field: Exclude<OpenField, null>) => (isOpen: boolean) =>
    setOpen((cur) => (isOpen ? field : cur === field ? null : cur));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!today) return;
    setAttempted(true);
    const v = validateTransfer(s, today);
    if (hasErrors(v)) {
      const first = (Object.keys(FIELD_IDS) as TransferField[]).find((k) => v[k]);
      if (first) document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    onSearch();
  };

  return (
    <form onSubmit={submit} noValidate aria-label="Search airport transfers and private transfers">
      <fieldset className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 md:mb-2.5">
        <legend className="sr-only">Trip type</legend>
        <div className={cn("inline-flex rounded-md bg-sand-100 p-1 ring-1 ring-ocean-900/5 md:rounded-full md:ring-white/15", GLASS)}>
          {(
            [
              ["one_way", "One way"],
              ["round_trip", "Round trip"],
            ] as const
          ).map(([value, text]) => (
            <label
              key={value}
              className={cn(
                "relative inline-flex h-9 cursor-pointer items-center rounded-[7px] px-4 text-sm font-semibold transition-colors duration-200 md:h-8 md:rounded-full md:px-3.5 md:text-[13px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ocean-600",
                s.tripType === value ? "bg-white text-ocean-900 shadow-xs" : "text-ink-muted hover:text-ink md:text-white/80 md:hover:text-white",
              )}
            >
              <input
                type="radio"
                name="tripType"
                value={value}
                checked={s.tripType === value}
                onChange={() => updateTransfer({ tripType: value })}
                className="sr-only"
              />
              {text}
            </label>
          ))}
        </div>
        <p className="hidden pr-2 text-[13px] text-white/90 [text-shadow:0_1px_8px_rgb(4_26_45/0.6)] md:block">Private vehicle · price per vehicle, not per person</p>
      </fieldset>

      <div
        className={cn(
          "grid grid-cols-1 items-start gap-2 md:grid-cols-2",
          FIELDS_BAR,
          roundTrip
            ? "xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto]"
            : "xl:grid-cols-[minmax(0,2.3fr)_minmax(0,1.1fr)_minmax(0,0.9fr)_auto]",
        )}
      >
        <div className="grid grid-cols-1 gap-2 md:col-span-2 md:grid-cols-2 md:gap-1.5 xl:col-span-1 xl:gap-0">
          <LocationSelector
            id={FIELD_IDS.pickup}
            label="Pickup location"
            placeholder="Airport, hotel or city"
            sheetTitle="Pickup location"
            icon={CircleDot}
            groups={locationGroups}
            value={s.pickupId}
            onChange={(pickupId) => {
              updateTransfer({ pickupId });
              if (!s.dropoffId) setOpen("dropoff");
            }}
            disabledId={s.dropoffId}
            disabledReason="Selected as destination"
            error={errors.pickup}
            open={open === "pickup"}
            onOpenChange={setOpenFor("pickup")}
            className="[&>button]:pr-14 md:[&>button]:pr-7"
          />
          <div className="relative">
            <button
              type="button"
              onClick={swapLocations}
              disabled={!s.pickupId && !s.dropoffId}
              aria-label="Swap pickup and destination"
              title="Swap pickup and destination"
              className={cn(
                "absolute right-4 top-0 z-[5] inline-flex size-8 -translate-y-[calc(50%+4px)] items-center justify-center rounded-full border border-line-strong bg-white text-ocean-700 shadow-xs transition-[transform,colors] hover:border-ocean-600 hover:bg-ocean-50 disabled:opacity-40",
                "md:left-0 md:right-auto md:top-7 md:-translate-x-[calc(50%+3px)] md:-translate-y-1/2 md:rotate-90 xl:-translate-x-1/2",
              )}
            >
              <ArrowUpDown className="size-4" aria-hidden />
            </button>
            <LocationSelector
              id={FIELD_IDS.dropoff}
              label="Destination"
              placeholder="Where to?"
              sheetTitle="Destination"
              icon={MapPin}
              groups={locationGroups}
              value={s.dropoffId}
              onChange={(dropoffId) => {
                updateTransfer({ dropoffId });
                if (!s.pickupDate) setOpen("pickupDate");
              }}
              disabledId={s.pickupId}
              disabledReason="Selected as pickup"
              error={errors.dropoff}
              open={open === "dropoff"}
              onOpenChange={setOpenFor("dropoff")}
              className="[&>button]:pr-14 md:[&>button]:pl-7 md:[&>button]:pr-4 xl:[&>button]:pl-9"
            />
          </div>
        </div>

        <DateSelector
          id={FIELD_IDS.pickupDate}
          label="Pickup date & time"
          sheetTitle="Pickup date & time"
          value={s.pickupDate}
          onChange={(pickupDate) => updateTransfer({ pickupDate })}
          time={{ value: s.pickupTime, onChange: (pickupTime) => updateTransfer({ pickupTime }), label: "Pickup time" }}
          error={errors.pickupDate}
          open={open === "pickupDate"}
          onOpenChange={setOpenFor("pickupDate")}
          onComplete={() => {
            if (roundTrip && !s.returnDate) setOpen("returnDate");
          }}
        />

        {roundTrip && (
          <DateSelector
            id={FIELD_IDS.returnDate}
            label="Return date & time"
            sheetTitle="Return date & time"
            value={s.returnDate}
            min={s.pickupDate}
            rangeStart={s.pickupDate}
            onChange={(returnDate) => updateTransfer({ returnDate })}
            time={{ value: s.returnTime, onChange: (returnTime) => updateTransfer({ returnTime }), label: "Return pickup time" }}
            error={errors.returnDate}
            open={open === "returnDate"}
            onOpenChange={setOpenFor("returnDate")}
            align="end"
          />
        )}

        <PassengerSelector
          id={FIELD_IDS.passengers}
          label="Passengers"
          sheetTitle="Passengers"
          noun={{ one: "passenger", other: "passengers" }}
          value={s.passengers}
          onChange={(passengers) => updateTransfer({ passengers })}
          maxTotal={PARTY_LIMITS.transfers.maxTotal}
          hint="Larger group? Search anyway — we’ll confirm the right vehicles for your party."
          error={errors.passengers}
          open={open === "passengers"}
          onOpenChange={setOpenFor("passengers")}
        />

        <SearchButton pending={pending} className={cn(roundTrip ? "md:col-span-1" : "md:col-span-2", "xl:col-span-1")}>
          Search transfers
        </SearchButton>
      </div>

      <ValidationSummary count={Object.keys(errors).length} />
    </form>
  );
}
