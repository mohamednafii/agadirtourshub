"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { siteConfig } from "@/config/site";
import { useCurrency } from "@/hooks/usePreferences";
import { track } from "@/lib/analytics";
import {
  buildActivityRequest,
  buildExcursionRequest,
  buildTransferRequest,
  submitSearch,
} from "@/lib/booking/search-client";
import { cn } from "@/lib/cn";
import type { BookingSearchRequest, BookingSearchResult, ServiceTab } from "@/types/booking";
import { SEARCH_ANCHOR_ID, useBookingSearch } from "./BookingSearchProvider";
import { ActivitySearchForm, ExcursionSearchForm } from "./ExperienceSearchForm";
import { GLASS_TAB_PIECE } from "./SearchFormParts";
import { SearchResultDialog } from "./SearchResultDialog";
import { TransferSearchForm } from "./TransferSearchForm";

const TABS: { id: ServiceTab; label: string; short: string }[] = [
  { id: "transfers", label: "Airport transfers", short: "Transfers" },
  { id: "excursions", label: "Excursions", short: "Excursions" },
  { id: "activities", label: "Activities", short: "Activities" },
];

function searchTerm(req: BookingSearchRequest): string {
  if (req.service === "transfer") return `${req.pickupLocationId} > ${req.dropoffLocationId}`;
  return req.query;
}

/**
 * Universal booking search: three service tabs, each with its own form.
 * Submitting builds a typed request and hands it to the search client
 * (`lib/booking/search-client.ts`), the integration point for the backend.
 */
export function BookingSearch() {
  const { state, setTab, highlightKey } = useBookingSearch();
  const currency = useCurrency();
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<BookingSearchResult | null>(null);
  const tabRefs = useRef<Record<ServiceTab, HTMLButtonElement | null>>({ transfers: null, excursions: null, activities: null });
  const abortRef = useRef<AbortController | null>(null);

  const run = async () => {
    const ctx = { currency, locale: siteConfig.defaultLocale };
    const request: BookingSearchRequest =
      state.tab === "transfers"
        ? buildTransferRequest(state.transfer, ctx)
        : state.tab === "excursions"
          ? buildExcursionRequest(state.excursion, ctx)
          : buildActivityRequest(state.activity, ctx);

    track({ name: "search", params: { search_term: searchTerm(request), service: request.service } });

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPending(true);
    try {
      setResult(await submitSearch(request, controller.signal));
    } catch {
      /* aborted */
    } finally {
      if (abortRef.current === controller) setPending(false);
    }
  };

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    let next = index;
    if (delta) next = (index + delta + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[TABS[next].id]?.focus();
  };

  return (
    <div
      id={SEARCH_ANCHOR_ID}
      className="relative scroll-mt-24 rounded-xl shadow-panel md:shadow-none"
    >
      {/* Phones: solid white card (it sits half on the light page). Tablet up there is
          no card: a smoked-glass pill of tabs above the white fields bar (see
          GLASS_TAB_PIECE and FIELDS_BAR), with the photo left open around them. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xl bg-white ring-1 ring-ocean-900/5 md:hidden" />
      {highlightKey > 0 && (
        <span key={highlightKey} aria-hidden className="pointer-events-none absolute inset-0 animate-highlight rounded-xl" />
      )}
      <div role="tablist" aria-label="What would you like to book?" className={cn(
          "relative flex border-b border-ocean-900/10 sm:gap-1 sm:px-2 md:gap-0.5 md:border-0",
          GLASS_TAB_PIECE,
        )}
      >
        {TABS.map((t, i) => {
          const selected = state.tab === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[t.id] = el;
              }}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
              className={cn(
                "relative flex h-12 min-w-0 flex-1 items-center justify-center px-1.5 text-[14px] font-semibold transition-colors duration-200 focus-ring-inset sm:flex-none sm:px-4 md:h-9 md:rounded-full md:px-4",
                selected
                  ? "text-ocean-800 md:bg-white md:text-ocean-900 md:shadow-xs"
                  : "text-ink-muted hover:text-ink md:text-white/80 md:hover:bg-white/10 md:hover:text-white",
              )}
            >
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-2 -bottom-px h-[3px] rounded-t-full transition-colors md:hidden",
                  selected ? "bg-ocean-700" : "bg-transparent",
                )}
              />
            </button>
          );
        })}
      </div>

      {TABS.map((t) => (
        <div
          key={t.id}
          id={`panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${t.id}`}
          hidden={state.tab !== t.id}
          className="relative p-3 sm:p-4 md:p-0"
        >
          {state.tab === t.id &&
            (t.id === "transfers" ? (
              <TransferSearchForm onSearch={run} pending={pending} />
            ) : t.id === "excursions" ? (
              <ExcursionSearchForm onSearch={run} pending={pending} />
            ) : (
              <ActivitySearchForm onSearch={run} pending={pending} />
            ))}
        </div>
      ))}

      <SearchResultDialog result={result} onClose={() => setResult(null)} />
    </div>
  );
}
