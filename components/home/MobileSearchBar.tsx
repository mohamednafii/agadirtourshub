"use client";

import { MessageCircle, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { SEARCH_ANCHOR_ID, useBookingSearch } from "@/components/booking/BookingSearchProvider";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { whatsappUrl } from "@/lib/whatsapp";

/**
 * Thumb-reachable bar on phones, shown once the hero search has scrolled
 * out of view. Brings the traveller back to the search in one tap.
 */
export function MobileSearchBar() {
  const { state, prefill } = useBookingSearch();
  const [visible, setVisible] = useState(false);
  const wa = whatsappUrl();

  useEffect(() => {
    const target = document.getElementById(SEARCH_ANCHOR_ID);
    const footer = document.querySelector("footer");
    if (!target) return;
    let searchAbove = false;
    let footerVisible = false;
    const sync = () => setVisible(searchAbove && !footerVisible);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === target) searchAbove = !e.isIntersecting && e.boundingClientRect.top < 0;
        else footerVisible = e.isIntersecting;
      }
      sync();
    });
    io.observe(target);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, []);

  const label =
    state.tab === "transfers" ? "Search transfers" : state.tab === "excursions" ? "Search excursions" : "Search activities";

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-12px_rgb(6_36_61/0.25)] backdrop-blur-md transition-transform duration-300 md:hidden",
        visible ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => prefill({ tab: state.tab })}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-sun-500 font-display text-base font-bold text-ocean-950 active:bg-sun-600"
        >
          <Search className="size-5" strokeWidth={2.5} aria-hidden />
          {label}
        </button>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with support on WhatsApp"
            onClick={() => track({ name: "contact_support", params: { channel: "whatsapp", context: "mobile_bar" } })}
            className="inline-flex size-12 items-center justify-center rounded-md border border-line-strong text-[#128C4B]"
          >
            <MessageCircle className="size-6" aria-hidden />
          </a>
        )}
      </div>
    </div>
  );
}
