"use client";

import { useEffect } from "react";
import { useBookingSearch } from "@/components/booking/BookingSearchProvider";
import { initialSearchState } from "@/lib/booking/form-state";

/**
 * On an excursion page, opens the booking search on the Excursions tab with
 * this excursion already selected (without scrolling, unlike `prefill`).
 */
export function PresetExcursionSearch({ excursionId }: { excursionId: string }) {
  const { setTab, updateExcursion } = useBookingSearch();
  useEffect(() => {
    setTab("excursions");
    updateExcursion({ query: `exp:${excursionId}` });
    // Leaving the page: don't carry this excursion over to the homepage search.
    return () => {
      setTab(initialSearchState.tab);
      updateExcursion({ query: initialSearchState.excursion.query });
    };
  }, [excursionId, setTab, updateExcursion]);
  return null;
}
