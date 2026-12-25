"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { cn } from "@/lib/cn";

/**
 * A short silent loop. It is only downloaded when it comes near the screen,
 * and only plays while it is visible. Never starts by itself for visitors who
 * ask for less motion or less data.
 */
export function FilmVideo({ src, paused, onPlaying, className }: { src: string; paused: boolean; onPlaying?: () => void; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (paused) return video.pause();
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return video.pause();
        // Refused in battery-saver modes: the photo simply stays.
        video.play().catch(() => {});
      },
      { threshold: 0.15 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [paused]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      tabIndex={-1}
      onPlaying={() => {
        setShown(true);
        onPlaying?.();
      }}
      className={cn("absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700", shown && "opacity-100", className)}
    />
  );
}

export function FilmButton({ paused, onClick, className }: { paused: boolean; onClick: () => void; className?: string }) {
  const { t } = useI18n();
  return (
    <button type="button" onClick={onClick} aria-label={paused ? t.media.play : t.media.pause} className={cn("grid size-11 place-items-center transition-colors", className)}>
      <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
        {paused ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />}
      </svg>
    </button>
  );
}

/** A film with its own pause button in the corner. */
export function Film({ src, className, controlClassName }: { src: string; className?: string; controlClassName?: string }) {
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  return (
    <>
      <FilmVideo src={src} paused={paused} onPlaying={() => setPlaying(true)} className={className} />
      {playing && (
        <FilmButton
          paused={paused}
          onClick={() => setPaused(!paused)}
          className={cn("absolute end-3 top-3 z-10 text-white/80 hover:text-white [&_svg]:drop-shadow-[0_0_6px_rgb(0_0_0/0.5)]", controlClassName)}
        />
      )}
    </>
  );
}
