"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";

interface CarouselProps {
  label: string;
  /** Heading shown on the same line as the previous/next buttons. */
  title: ReactNode;
  children: ReactNode;
}

/**
 * Native scroll-snap row that runs off the edge of the screen, with
 * previous/next controls. Content is server-rendered; swipe works without JS.
 */
export function Carousel({ label, title, children }: CarouselProps) {
  const { t, dir: direction } = useI18n();
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    // Negative when the page reads from right to left.
    const scrolled = Math.abs(el.scrollLeft);
    setCanPrev(scrolled > 4);
    setCanNext(scrolled + el.clientWidth < el.scrollWidth - 4);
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

  const scroll = (step: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: step * (direction === "rtl" ? -1 : 1) * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  const btn = "inline-flex size-12 items-center justify-center text-ink transition-opacity disabled:opacity-25";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="gutter mb-8 flex items-end justify-between md:mb-12">
        {title}
        <div className="-me-3 hidden md:flex">
          <button type="button" className={btn} onClick={() => scroll(-1)} disabled={!canPrev} aria-label={t.media.previous}>
            <ArrowLeft className="size-7 rtl:rotate-180" strokeWidth={1.5} aria-hidden />
          </button>
          <button type="button" className={btn} onClick={() => scroll(1)} disabled={!canNext} aria-label={t.media.next}>
            <ArrowRight className="size-7 rtl:rotate-180" strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </div>
      <ul
        ref={trackRef}
        className="gutter flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto scrollbar-none md:scroll-px-8 md:gap-6 xl:scroll-px-12"
      >
        {children}
      </ul>
    </div>
  );
}
