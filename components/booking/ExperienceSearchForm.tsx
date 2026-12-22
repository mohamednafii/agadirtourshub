"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useToday } from "@/hooks/useToday";
import { PARTY_LIMITS, type ExperienceFormState } from "@/lib/booking/form-state";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { useI18n } from "@/components/i18n/I18nProvider";
import { buildTripGroups } from "@/lib/booking/search-options";
import { hasErrors, validateExperience, type ExperienceField } from "@/lib/booking/validation";
import type { FieldErrors } from "@/types/booking";
import { useBookingSearch } from "./BookingSearchProvider";
import { DateSelector } from "./fields/DateSelector";
import { LocationSelector } from "./fields/LocationSelector";
import { PassengerSelector } from "./fields/PassengerSelector";
import { SearchButton, ValidationSummary } from "./SearchFormParts";

type Kind = "excursions" | "activities";
type OpenField = "query" | "date" | "party" | null;

function ExperienceSearchForm({ kind, onSearch, pending }: { kind: Kind; onSearch: () => void; pending: boolean }) {
  const ctx = useBookingSearch();
  const s: ExperienceFormState = kind === "excursions" ? ctx.state.excursion : ctx.state.activity;
  const update = kind === "excursions" ? ctx.updateExcursion : ctx.updateActivity;
  const { t } = useI18n();
  const copy = t.search[kind];
  const catalog = useCatalog();
  const groups = useMemo(() => buildTripGroups(kind, t.nav[kind], catalog), [kind, t, catalog]);
  const today = useToday();
  const [open, setOpen] = useState<OpenField>(null);
  const [attempted, setAttempted] = useState(false);
  const ids: Record<ExperienceField, string> = { query: `${kind}-query`, date: `${kind}-date`, party: `${kind}-party` };

  const errors: FieldErrors<ExperienceField> = attempted && today ? validateExperience(s, today, kind, t.validation) : {};
  const setOpenFor = (field: Exclude<OpenField, null>) => (isOpen: boolean) =>
    setOpen((cur) => (isOpen ? field : cur === field ? null : cur));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!today) return;
    setAttempted(true);
    const v = validateExperience(s, today, kind, t.validation);
    if (hasErrors(v)) {
      const first = (["query", "date", "party"] as const).find((k) => v[k]);
      if (first) document.getElementById(ids[first])?.focus();
      return;
    }
    onSearch();
  };

  return (
    <form onSubmit={submit} noValidate aria-label={copy.form}>
      <div
        className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
      >
        <LocationSelector
          id={ids.query}
          label={copy.query}
          placeholder={copy.placeholder}
          sheetTitle={copy.query}
          searchPlaceholder={copy.filter}
          groups={groups}
          value={s.query}
          onChange={(query) => {
            update({ query });
            if (!s.date) setOpen("date");
          }}
          error={errors.query}
          open={open === "query"}
          onOpenChange={setOpenFor("query")}
          className="lg:[&>button]:border-s-0"
        />
        <DateSelector
          id={ids.date}
          label={copy.date}
          sheetTitle={copy.date}
          value={s.date}
          onChange={(date) => update({ date })}
          error={errors.date}
          open={open === "date"}
          onOpenChange={setOpenFor("date")}
        />
        <PassengerSelector
          id={ids.party}
          label={copy.party}
          sheetTitle={copy.party}
          noun={kind === "excursions" ? t.party.traveller : t.party.participant}
          value={s.party}
          onChange={(party) => update({ party })}
          maxTotal={PARTY_LIMITS[kind].maxTotal}
          hint={t.search.childrenHint}
          error={errors.party}
          open={open === "party"}
          onOpenChange={setOpenFor("party")}
        />
        <SearchButton pending={pending}>{t.search.checkDates}</SearchButton>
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
