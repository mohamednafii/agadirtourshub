"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useTransition, type KeyboardEvent } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { track } from "@/lib/analytics";
import { experienceSearchHref, transferSearchHref } from "@/lib/booking/trip-url";
import { cn } from "@/lib/cn";
import type { ServiceTab } from "@/types/booking";
import { SEARCH_ANCHOR_ID, useBookingSearch } from "./BookingSearchProvider";
import { ActivitySearchForm, ExcursionSearchForm } from "./ExperienceSearchForm";
import { TransferSearchForm } from "./TransferSearchForm";

const TABS: ServiceTab[] = ["excursions", "activities", "transfers"];

/**
 * Universal booking search: three service tabs, each with its own form.
 * Searching opens the page of the chosen trip, with the date and the group
 * in its address (`lib/booking/trip-url.ts`): price, plan, photos, request.
 */
export function BookingSearch({ className }: { className?: string }) {
  const { state, setTab, highlightKey } = useBookingSearch();
  const { t, dir, href: localized } = useI18n();
  const catalog = useCatalog();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const tabRefs = useRef<Record<ServiceTab, HTMLButtonElement | null>>({ transfers: null, excursions: null, activities: null });

  const { pickupId, dropoffId } = state.transfer;
  const path =
    state.tab !== "transfers"
      ? experienceSearchHref(catalog, state.tab === "excursions" ? state.excursion : state.activity)
      : pickupId && dropoffId
        ? transferSearchHref(catalog, state.transfer)
        : null;
  const href = path && localized(path);

  // The page loads while the traveller picks a date.
  useEffect(() => {
    if (href) router.prefetch(href, { kind: "full" });
  }, [href, router]);

  const run = () => {
    if (!path || !href) return;
    track({ name: "search", params: { search_term: path.split("?")[0], service: state.tab } });
    startTransition(() => router.push(href));
  };

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const delta = e.key === forward ? 1 : e.key === "ArrowLeft" || e.key === "ArrowRight" ? -1 : 0;
    let next = index;
    if (delta) next = (index + delta + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(TABS[next]);
    tabRefs.current[TABS[next]]?.focus();
  };

  return (
    <div id={SEARCH_ANCHOR_ID} className={cn("relative scroll-mt-24 bg-white", className)}>
      {highlightKey > 0 && (
        <span key={highlightKey} aria-hidden className="pointer-events-none absolute inset-0 z-10 animate-highlight" />
      )}
      <div role="tablist" aria-label={t.search.label} className="flex gap-6 lg:px-6">
        {TABS.map((id, i) => {
          const selected = state.tab === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              id={`tab-${id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`panel-${id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setTab(id)}
              onKeyDown={(e) => onTabKeyDown(e, i)}
              className={cn(
                "h-14 text-[17px] font-medium transition-colors focus-ring-inset",
                selected ? "text-ink underline decoration-2 underline-offset-[8px]" : "text-ink-muted hover:text-ink",
              )}
            >
              {t.nav[id]}
            </button>
          );
        })}
      </div>

      {TABS.map((id) => (
        <div
          key={id}
          id={`panel-${id}`}
          role="tabpanel"
          aria-labelledby={`tab-${id}`}
          hidden={state.tab !== id}
          className="lg:border-t lg:border-line"
        >
          {state.tab === id &&
            (id === "transfers" ? (
              <TransferSearchForm onSearch={run} pending={pending} />
            ) : id === "excursions" ? (
              <ExcursionSearchForm onSearch={run} pending={pending} />
            ) : (
              <ActivitySearchForm onSearch={run} pending={pending} />
            ))}
        </div>
      ))}
    </div>
  );
}
