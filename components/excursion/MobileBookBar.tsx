"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { SEARCH_ANCHOR_ID } from "@/components/booking/BookingSearchProvider";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { Price } from "@/components/ui/Price";
import { cn } from "@/lib/cn";
import type { Experience } from "@/types/catalog";

/**
 * Phones and tablets: price and "Check availability" pinned to the bottom of
 * the screen. It slides away while the booking panel or the footer is on
 * screen, so it never covers them.
 */
export function MobileBookBar({ excursion: e }: { excursion: Experience }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const targets = [document.getElementById(SEARCH_ANCHOR_ID), document.querySelector("footer")].filter(
      (el): el is HTMLElement => el !== null,
    );
    if (!targets.length) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setHidden(visible.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-14px_rgb(6_36_61/0.3)] backdrop-blur-md transition-transform duration-300 ease-out-soft lg:hidden",
        hidden && "translate-y-full",
      )}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
    >
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        {e.pricing ? (
          <Price pricing={e.pricing} size="md" stacked />
        ) : (
          <p className="leading-tight">
            <span className="block text-[13px] text-ink-muted">Price</span>
            <span className="font-display text-lg font-bold text-ocean-900">On request</span>
          </p>
        )}
        <SearchTrigger
          prefill={{ tab: "excursions", query: `exp:${e.id}` }}
          item={{ id: e.id, name: e.title, list: "Excursion page (mobile bar)", category: e.type }}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl bg-sun-500 px-5 font-display text-[15px] font-bold text-ocean-950 transition-[background-color,transform] duration-150 hover:bg-sun-600 active:scale-[0.98]"
        >
          Check availability
          <ArrowRight className="size-4" aria-hidden />
        </SearchTrigger>
      </div>
    </div>
  );
}
