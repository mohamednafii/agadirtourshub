"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { SEARCH_ANCHOR_ID, useBookingSearch } from "@/components/booking/BookingSearchProvider";
import { useI18n } from "@/components/i18n/I18nProvider";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { whatsappUrl } from "@/lib/whatsapp";

/**
 * Thumb-reachable bar on phones, shown once the hero search has scrolled
 * out of view. Brings the traveller back to the search in one tap.
 */
export function MobileSearchBar() {
  const { state, prefill } = useBookingSearch();
  const { t } = useI18n();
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

  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-12px_rgb(17_17_17/0.25)] transition-transform duration-300 md:hidden",
        visible ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => prefill({ tab: state.tab })}
          className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-brand text-[17px] font-semibold text-white active:bg-brand-dark"
        >
          {t.search.checkDates}
        </button>
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.home.whatsapp}
            onClick={() => track({ name: "contact_support", params: { channel: "whatsapp", context: "mobile_bar" } })}
            className="inline-flex size-12 items-center justify-center text-[#128C4B]"
          >
            <MessageCircle className="size-6" aria-hidden />
          </a>
        )}
      </div>
    </div>
  );
}
