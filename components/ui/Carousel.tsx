"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CarouselProps {
  label: string;
  children: ReactNode;
  /** Classes for the scrolling track (set item widths on children). */
  trackClassName?: string;
  className?: string;
}

/**
 * Native scroll-snap carousel with previous/next controls. Content is
 * server-rendered; this only adds the buttons. Swipe works without JS.
 */
export function Carousel({ label, children, trackClassName, className }: CarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update]);

  const scroll = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  };

  const btn =
    "inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-white text-ocean-900 shadow-xs transition-colors hover:border-ocean-600 hover:bg-ocean-50 disabled:pointer-events-none disabled:opacity-35";

  return (
    <div className={cn("relative", className)} role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="absolute -top-[72px] right-0 hidden gap-2 md:flex">
        <button type="button" className={btn} onClick={() => scroll(-1)} disabled={!canPrev} aria-label="Previous">
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button type="button" className={btn} onClick={() => scroll(1)} disabled={!canNext} aria-label="Next">
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
      <ul
        ref={trackRef}
        className={cn(
          "-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 scrollbar-none sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:px-0",
          trackClassName,
        )}
      >
        {children}
      </ul>
    </div>
  );
}
