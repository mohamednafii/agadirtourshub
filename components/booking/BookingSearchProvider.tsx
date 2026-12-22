"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useReducer, useState, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import {
  initialSearchState,
  type ExperienceFormState,
  type SearchFormsState,
  type TransferFormState,
} from "@/lib/booking/form-state";
import type { ServiceTab } from "@/types/booking";

type Action =
  | { type: "tab"; tab: ServiceTab }
  | { type: "transfer"; patch: Partial<TransferFormState> }
  | { type: "excursion"; patch: Partial<ExperienceFormState> }
  | { type: "activity"; patch: Partial<ExperienceFormState> }
  | { type: "swap" };

function reducer(state: SearchFormsState, action: Action): SearchFormsState {
  switch (action.type) {
    case "tab":
      return { ...state, tab: action.tab };
    case "transfer":
      return { ...state, transfer: { ...state.transfer, ...action.patch } };
    case "excursion":
      return { ...state, excursion: { ...state.excursion, ...action.patch } };
    case "activity":
      return { ...state, activity: { ...state.activity, ...action.patch } };
    case "swap":
      return {
        ...state,
        transfer: { ...state.transfer, pickupId: state.transfer.dropoffId, dropoffId: state.transfer.pickupId },
      };
  }
}

export interface PrefillRequest {
  tab: ServiceTab;
  transfer?: Partial<Pick<TransferFormState, "pickupId" | "dropoffId">>;
  /** "exp:<id>" */
  query?: string;
}

interface BookingSearchContextValue {
  state: SearchFormsState;
  setTab: (tab: ServiceTab) => void;
  updateTransfer: (patch: Partial<TransferFormState>) => void;
  updateExcursion: (patch: Partial<ExperienceFormState>) => void;
  updateActivity: (patch: Partial<ExperienceFormState>) => void;
  swapLocations: () => void;
  /** Pre-fill the search from anywhere on the page and bring it into view. */
  prefill: (request: PrefillRequest) => void;
  /** Increments on every prefill so the panel can play a highlight. */
  highlightKey: number;
}

const BookingSearchContext = createContext<BookingSearchContextValue | null>(null);

export const SEARCH_ANCHOR_ID = "search";

export function BookingSearchProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialSearchState);
  const [highlightKey, setHighlightKey] = useState(0);
  const router = useRouter();
  const { href } = useI18n();

  const setTab = useCallback((tab: ServiceTab) => dispatch({ type: "tab", tab }), []);
  const updateTransfer = useCallback((patch: Partial<TransferFormState>) => dispatch({ type: "transfer", patch }), []);
  const updateExcursion = useCallback((patch: Partial<ExperienceFormState>) => dispatch({ type: "excursion", patch }), []);
  const updateActivity = useCallback((patch: Partial<ExperienceFormState>) => dispatch({ type: "activity", patch }), []);
  const swapLocations = useCallback(() => dispatch({ type: "swap" }), []);

  const prefill = useCallback((req: PrefillRequest) => {
    dispatch({ type: "tab", tab: req.tab });
    if (req.tab === "transfers" && req.transfer) dispatch({ type: "transfer", patch: req.transfer });
    if (req.tab === "excursions" && req.query) dispatch({ type: "excursion", patch: { query: req.query } });
    if (req.tab === "activities" && req.query) dispatch({ type: "activity", patch: { query: req.query } });
    setHighlightKey((k) => k + 1);

    const el = document.getElementById(SEARCH_ANCHOR_ID);
    if (el) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    } else {
      // Pages without a search panel: the state lives in the root layout, so it
      // survives the navigation to the homepage search.
      router.push(href(`/#${SEARCH_ANCHOR_ID}`));
    }
  }, [router, href]);

  const value = useMemo(
    () => ({ state, setTab, updateTransfer, updateExcursion, updateActivity, swapLocations, prefill, highlightKey }),
    [state, setTab, updateTransfer, updateExcursion, updateActivity, swapLocations, prefill, highlightKey],
  );

  return <BookingSearchContext.Provider value={value}>{children}</BookingSearchContext.Provider>;
}

export function useBookingSearch() {
  const ctx = useContext(BookingSearchContext);
  if (!ctx) throw new Error("useBookingSearch must be used inside <BookingSearchProvider>");
  return ctx;
}
