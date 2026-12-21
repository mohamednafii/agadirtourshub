"use client";

import { Loader2, Search } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Tablet up, the search sits over the hero photo as a compact smoked-glass pill
 * of service tabs above one solid white bar holding the fields (single row with
 * thin dividers on desktop, like the big booking sites). Phones keep the plain
 * white card.
 */
export const GLASS = "md:bg-ocean-950/55 md:backdrop-blur-xl";

/** Glass pill row above the bar (service tabs). */
export const GLASS_TAB_PIECE = `md:mb-2.5 md:w-fit md:rounded-full md:p-1 ${GLASS}`;

/** The white fields bar. */
export const FIELDS_BAR = "md:gap-1.5 md:rounded-2xl md:bg-white md:p-2 md:shadow-panel md:ring-1 md:ring-ocean-900/5 xl:items-center xl:gap-0 xl:p-1.5";

export function SearchButton({ pending, className, children }: { pending: boolean; className?: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending || undefined}
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-sun-500 px-5 font-display text-[15px] font-bold text-ocean-950 transition-[background-color,transform] duration-150 md:rounded-xl xl:ml-1.5 xl:w-auto xl:px-6",
        "hover:bg-sun-600 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80",
        className,
      )}
    >
      {pending ? <Loader2 className="size-[18px] animate-spin" aria-hidden /> : <Search className="size-[18px]" strokeWidth={2.5} aria-hidden />}
      <span className="xl:hidden">{children}</span>
      <span className="hidden xl:inline">Search</span>
    </button>
  );
}

/** Screen-reader announcement of validation problems after a submit attempt. */
export function ValidationSummary({ count }: { count: number }) {
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {count > 0 ? `Please check ${count} ${count === 1 ? "field" : "fields"} before searching.` : ""}
    </p>
  );
}
