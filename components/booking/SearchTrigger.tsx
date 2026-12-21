"use client";

import type { ReactNode } from "react";
import { track } from "@/lib/analytics";
import { useBookingSearch, type PrefillRequest } from "./BookingSearchProvider";

interface SearchTriggerProps {
  prefill: PrefillRequest;
  /** Analytics: the item being selected. */
  item?: { id: string; name: string; list: string; category?: string };
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  /** Makes the whole parent card clickable via an overlay pseudo-element. */
  stretched?: boolean;
}

/**
 * Button that pre-fills the booking search and scrolls to it. Lets
 * server-rendered cards and menus drive the search without becoming client
 * components themselves (and without linking to pages that don't exist yet).
 */
export function SearchTrigger({ prefill, item, className, children, stretched, ...rest }: SearchTriggerProps) {
  const { prefill: run } = useBookingSearch();
  return (
    <button
      type="button"
      className={[className, stretched ? "after:absolute after:inset-0 after:content-['']" : ""].filter(Boolean).join(" ")}
      aria-label={rest["aria-label"]}
      onClick={() => {
        if (item) {
          track({
            name: "select_item",
            params: { item_id: item.id, item_name: item.name, item_list_name: item.list, item_category: item.category },
          });
        }
        run(prefill);
      }}
    >
      {children}
    </button>
  );
}
