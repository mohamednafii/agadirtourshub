"use client";

import { ArrowUpDown } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { useI18n } from "@/components/i18n/I18nProvider";
import { PARTY_LIMITS } from "@/lib/booking/form-state";
import { buildLocationGroups } from "@/lib/booking/search-options";
import { hasErrors, validateTransfer, type TransferField } from "@/lib/booking/validation";
import { cn } from "@/lib/cn";
import { compareISODate } from "@/lib/date";
import { useToday } from "@/hooks/useToday";
import type { FieldErrors } from "@/types/booking";
import { useBookingSearch } from "./BookingSearchProvider";
import { DateSelector } from "./fields/DateSelector";
import { LocationSelector } from "./fields/LocationSelector";
import { PassengerSelector } from "./fields/PassengerSelector";
import { SearchButton, ValidationSummary } from "./SearchFormParts";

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
  const { t } = useI18n();
  const copy = t.search.transfers;
  const catalog = useCatalog();
  const locationGroups = useMemo(() => buildLocationGroups(catalog), [catalog]);
  const s = state.transfer;
  const today = useToday();
  const [open, setOpen] = useState<OpenField>(null);
  const [attempted, setAttempted] = useState(false);
  const roundTrip = s.tripType === "round_trip";

  const errors: FieldErrors<TransferField> = attempted && today ? validateTransfer(s, today, t.validation) : {};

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
    const v = validateTransfer(s, today, t.validation);
    if (hasErrors(v)) {
      const first = (Object.keys(FIELD_IDS) as TransferField[]).find((k) => v[k]);
      if (first) document.getElementById(FIELD_IDS[first])?.focus();
      return;
    }
    onSearch();
  };

  return (
    <form onSubmit={submit} noValidate aria-label={copy.form}>
      <fieldset className="flex gap-5 pt-1 lg:absolute lg:end-6 lg:top-0 lg:h-14 lg:items-center lg:pt-0">
        <legend className="sr-only">{t.fields.tripType}</legend>
        {(
          [
            ["one_way", t.fields.oneWay],
            ["round_trip", t.fields.roundTrip],
          ] as const
        ).map(([value, text]) => (
          <label
            key={value}
            className={cn(
              "relative inline-flex h-10 cursor-pointer items-center text-[15px] font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink",
              s.tripType === value ? "text-ink underline decoration-2 underline-offset-[6px]" : "text-ink-muted hover:text-ink",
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
      </fieldset>

      <div
        className={cn(
          "grid grid-cols-1",
          roundTrip
            ? "lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.85fr)_auto]"
            : "lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_auto]",
        )}
      >
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <LocationSelector
            id={FIELD_IDS.pickup}
            label={copy.from}
            placeholder={copy.fromPlaceholder}
            sheetTitle={copy.fromTitle}
            searchPlaceholder={copy.filter}
            groups={locationGroups}
            value={s.pickupId}
            onChange={(pickupId) => {
              updateTransfer({ pickupId });
              if (!s.dropoffId) setOpen("dropoff");
            }}
            disabledId={s.dropoffId}
            disabledReason={copy.takenAsDestination}
            error={errors.pickup}
            open={open === "pickup"}
            onOpenChange={setOpenFor("pickup")}
            className="lg:[&>button]:border-s-0 lg:[&>button]:pe-10"
          />
          <div className="relative">
            <button
              type="button"
              onClick={swapLocations}
              disabled={!s.pickupId && !s.dropoffId}
              aria-label={copy.swap}
              title={copy.swap}
              className={cn(
                "absolute end-0 top-0 z-[5] inline-flex size-11 -translate-y-1/2 items-center justify-center bg-white text-ink disabled:opacity-40",
                "lg:start-0 lg:end-auto lg:top-1/2 lg:size-9 lg:-translate-x-1/2 lg:rotate-90 lg:rtl:translate-x-1/2",
              )}
            >
              <ArrowUpDown className="size-4" aria-hidden />
            </button>
            <LocationSelector
              id={FIELD_IDS.dropoff}
              label={copy.to}
              placeholder={copy.toPlaceholder}
              sheetTitle={copy.toTitle}
              searchPlaceholder={copy.filter}
              groups={locationGroups}
              value={s.dropoffId}
              onChange={(dropoffId) => {
                updateTransfer({ dropoffId });
                if (!s.pickupDate) setOpen("pickupDate");
              }}
              disabledId={s.pickupId}
              disabledReason={copy.takenAsPickup}
              error={errors.dropoff}
              open={open === "dropoff"}
              onOpenChange={setOpenFor("dropoff")}
              className="lg:[&>button]:ps-9"
            />
          </div>
        </div>

        <DateSelector
          id={FIELD_IDS.pickupDate}
          label={t.fields.pickup}
          sheetTitle={t.fields.pickupTitle}
          value={s.pickupDate}
          onChange={(pickupDate) => updateTransfer({ pickupDate })}
          time={{ value: s.pickupTime, onChange: (pickupTime) => updateTransfer({ pickupTime }), label: t.fields.pickupTime }}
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
            label={t.fields.return}
            sheetTitle={t.fields.returnTitle}
            value={s.returnDate}
            min={s.pickupDate}
            rangeStart={s.pickupDate}
            onChange={(returnDate) => updateTransfer({ returnDate })}
            time={{ value: s.returnTime, onChange: (returnTime) => updateTransfer({ returnTime }), label: t.fields.returnTime }}
            error={errors.returnDate}
            open={open === "returnDate"}
            onOpenChange={setOpenFor("returnDate")}
            align="end"
          />
        )}

        <PassengerSelector
          id={FIELD_IDS.passengers}
          label={t.party.passengers}
          sheetTitle={t.party.passengers}
          noun={t.party.passenger}
          value={s.passengers}
          onChange={(passengers) => updateTransfer({ passengers })}
          maxTotal={PARTY_LIMITS.transfers.maxTotal}
          hint={copy.groupHint}
          error={errors.passengers}
          open={open === "passengers"}
          onOpenChange={setOpenFor("passengers")}
        />

        <SearchButton pending={pending}>{t.search.seePrice}</SearchButton>
      </div>

      <ValidationSummary count={Object.keys(errors).length} />
    </form>
  );
}
