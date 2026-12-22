"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { cn } from "@/lib/cn";

/**
 * A short silent loop. It is only downloaded when it comes near the screen,
 * and only plays while it is visible. Never starts by itself for visitors who
 * ask for less motion or less data.
 */
export function Film({ src, className, controlClassName }: { src: string; className?: string; controlClassName?: string }) {
  const { t } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [shown, setShown] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || paused) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return video.pause();
        setAllowed(true);
        // Refused in battery-saver modes: the photo simply stays.
        video.play().catch(() => {});
      },
      { threshold: 0.15 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [paused]);

  const toggle = () => {
    if (paused) return setPaused(false);
    ref.current?.pause();
    setPaused(true);
  };

  return (
    <>
      <video
        ref={ref}
        src={src}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden
        tabIndex={-1}
        onPlaying={() => setShown(true)}
        className={cn("absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700", shown && "opacity-100", className)}
      />
      {allowed && shown && (
        <button
          type="button"
          onClick={toggle}
          aria-label={paused ? t.media.play : t.media.pause}
          className={cn("absolute end-3 top-3 z-10 grid size-11 place-items-center text-white/80 transition-colors hover:text-white", controlClassName)}
        >
          <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current drop-shadow-[0_0_6px_rgb(0_0_0/0.5)]">
            {paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />}
          </svg>
        </button>
      )}
    </>
  );
}
