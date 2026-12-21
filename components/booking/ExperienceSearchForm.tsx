"use client";

import { Search } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { useToday } from "@/hooks/useToday";
import { PARTY_LIMITS, type ExperienceFormState } from "@/lib/booking/form-state";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { buildActivityGroups, buildExcursionGroups } from "@/lib/booking/search-options";
import { hasErrors, validateExperience, type ExperienceField } from "@/lib/booking/validation";
import type { FieldErrors } from "@/types/booking";
import { useBookingSearch } from "./BookingSearchProvider";
import { DateSelector } from "./fields/DateSelector";
import { LocationSelector } from "./fields/LocationSelector";
import { PassengerSelector } from "./fields/PassengerSelector";
import { cn } from "@/lib/cn";
import { FIELDS_BAR, SearchButton, ValidationSummary } from "./SearchFormParts";

type Kind = "excursions" | "activities";
type OpenField = "query" | "date" | "party" | null;

const COPY = {
  excursions: {
    queryLabel: "Destination or excursion",
    queryPlaceholder: "Paradise Valley, Essaouira…",
    searchPlaceholder: "Search day trips or destinations",
    dateLabel: "Travel date",
    partyLabel: "Travellers",
    noun: { one: "traveller", other: "travellers" },
    button: "Search excursions",
    formLabel: "Search excursions and day trips",
    icon: Search,
  },
  activities: {
    queryLabel: "Activity or destination",
    queryPlaceholder: "Surfing, quad biking…",
    searchPlaceholder: "Search activities or destinations",
    dateLabel: "Date",
    partyLabel: "Participants",
    noun: { one: "participant", other: "participants" },
    button: "Search activities",
    formLabel: "Search activities and experiences",
    icon: Search,
  },
} as const;

function ExperienceSearchForm({ kind, onSearch, pending }: { kind: Kind; onSearch: () => void; pending: boolean }) {
  const ctx = useBookingSearch();
  const s: ExperienceFormState = kind === "excursions" ? ctx.state.excursion : ctx.state.activity;
  const update = kind === "excursions" ? ctx.updateExcursion : ctx.updateActivity;
  const copy = COPY[kind];
  const catalog = useCatalog();
  const groups = useMemo(() => (kind === "excursions" ? buildExcursionGroups(catalog) : buildActivityGroups(catalog)), [kind, catalog]);
  const today = useToday();
  const [open, setOpen] = useState<OpenField>(null);
  const [attempted, setAttempted] = useState(false);
  const ids: Record<ExperienceField, string> = { query: `${kind}-query`, date: `${kind}-date`, party: `${kind}-party` };

  const errors: FieldErrors<ExperienceField> = attempted && today ? validateExperience(s, today, kind) : {};
  const setOpenFor = (field: Exclude<OpenField, null>) => (isOpen: boolean) =>
    setOpen((cur) => (isOpen ? field : cur === field ? null : cur));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!today) return;
    setAttempted(true);
    const v = validateExperience(s, today, kind);
    if (hasErrors(v)) {
      const first = (["query", "date", "party"] as const).find((k) => v[k]);
      if (first) document.getElementById(ids[first])?.focus();
      return;
    }
    onSearch();
  };

  return (
    <form onSubmit={submit} noValidate aria-label={copy.formLabel}>
      <div
        className={cn(
          "grid grid-cols-1 items-start gap-2 md:grid-cols-2 xl:grid-cols-[minmax(0,2.2fr)_minmax(0,1.1fr)_minmax(0,1fr)_auto]",
          FIELDS_BAR,
        )}
      >
        <LocationSelector
          id={ids.query}
          label={copy.queryLabel}
          placeholder={copy.queryPlaceholder}
          sheetTitle={copy.queryLabel}
          searchPlaceholder={copy.searchPlaceholder}
          icon={copy.icon}
          groups={groups}
          value={s.query}
          onChange={(query) => {
            update({ query });
            if (!s.date) setOpen("date");
          }}
          error={errors.query}
          open={open === "query"}
          onOpenChange={setOpenFor("query")}
          className="md:col-span-2 xl:col-span-1"
        />
        <DateSelector
          id={ids.date}
          label={copy.dateLabel}
          sheetTitle={copy.dateLabel}
          value={s.date}
          onChange={(date) => update({ date })}
          error={errors.date}
          open={open === "date"}
          onOpenChange={setOpenFor("date")}
        />
        <PassengerSelector
          id={ids.party}
          label={copy.partyLabel}
          sheetTitle={copy.partyLabel}
          noun={copy.noun}
          value={s.party}
          onChange={(party) => update({ party })}
          maxTotal={PARTY_LIMITS[kind].maxTotal}
          hint="Children’s prices and age limits are confirmed for each experience."
          error={errors.party}
          open={open === "party"}
          onOpenChange={setOpenFor("party")}
        />
        <SearchButton pending={pending} className="md:col-span-2 xl:col-span-1">
          {copy.button}
        </SearchButton>
      </div>
      <ValidationSummary count={Object.keys(errors).length} />
    </form>
  );
}

export function ExcursionSearchForm(props: { onSearch: () => void; pending: boolean }) {
  return <ExperienceSearchForm kind="excursions" {...props} />;
}

export function ActivitySearchForm(props: { onSearch: () => void; pending: boolean }) {
  return <ExperienceSearchForm kind="activities" {...props} />;
}
