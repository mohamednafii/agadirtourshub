"use client";

import { useState } from "react";
import { FilmButton, FilmVideo } from "@/components/ui/Film";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";
import type { FilmSet } from "@/types/catalog";

/**
 * Short films, edge to edge, in frames of the same shape as the films. Five: a
 * tall one next to four wide ones. Three: a wide one between two tall ones (the
 * last is cut to match the first). On phones the second film takes the whole
 * width and the others stand below it. Two wide ones: side by side, or one above
 * the other on phones. One button pauses them all.
 */
export function TripFilms({ title, films }: FilmSet) {
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const two = films.length === 2;
  const three = films.length === 3;
  const sizes = (i: number) => {
    if (two) return "(min-width: 768px) 50vw, 100vw";
    if (i === 1) return three ? "(min-width: 768px) 62vw, 100vw" : "(min-width: 768px) 38vw, 100vw";
    // Cut from a wide photo, which has to be as high as the frame.
    if (three && i === 2) return "(min-width: 768px) 62vw, 160vw";
    return i === 0 ? "(min-width: 768px) 24vw, 50vw" : "(min-width: 768px) 38vw, 50vw";
  };
  return (
    <section aria-labelledby="films-title" className="mt-20 md:mt-32 lg:mt-16">
      <div className="gutter mb-8 flex items-end justify-between gap-6 md:mb-12">
        <h2 id="films-title" className="type-title">
          {title}
        </h2>
        {playing && <FilmButton paused={paused} onClick={() => setPaused(!paused)} className="-me-3 shrink-0 text-ink-muted hover:text-ink" />}
      </div>
      <div className={cn("grid gap-1", two ? "md:grid-cols-2" : "grid-cols-2", !two && (three ? "md:aspect-[209/72] md:grid-cols-[81fr_256fr_81fr]" : "md:aspect-[337/144] md:grid-cols-[81fr_128fr_128fr] md:grid-rows-2"))}>
        {films.map(({ film, ...photo }, i) => (
          <div
            key={photo.src}
            className={cn(
              "relative overflow-hidden bg-sand-200",
              two ? "aspect-video" : three && i !== 1 ? "aspect-[9/16] md:aspect-auto" : i === 0 ? "row-span-3 md:row-span-2" : "aspect-video md:aspect-auto",
              !two && i === 1 && "order-first col-span-2 md:order-none md:col-span-1",
            )}
          >
            <Photo image={photo} sizes={sizes(i)} />
            {film && <FilmVideo src={film} paused={paused} onPlaying={() => setPlaying(true)} />}
          </div>
        ))}
      </div>
    </section>
  );
}
