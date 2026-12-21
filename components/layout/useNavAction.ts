"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useBookingSearch } from "@/components/booking/BookingSearchProvider";
import type { NavAction } from "@/data/navigation";

export function useNavAction() {
  const { prefill } = useBookingSearch();
  const router = useRouter();
  return useCallback(
    (action: NavAction) => {
      if (action.type === "prefill") {
        prefill(action.prefill);
        return;
      }
      if (action.type === "link") {
        router.push(action.href);
        return;
      }
      const el = document.querySelector(action.href);
      if (el) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        history.replaceState(null, "", action.href);
      } else {
        // Homepage sections, opened from another page.
        router.push(`/${action.href}`);
      }
    },
    [prefill, router],
  );
}
