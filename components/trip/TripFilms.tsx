"use client";

import { useState } from "react";
import { FilmButton, FilmVideo } from "@/components/ui/Film";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";
import type { FilmSet } from "@/types/catalog";

/**
 * Five short films, edge to edge: a tall one next to four wide ones, in frames
 * of the same shape as the films, so nothing is cut. On phones the second film
 * takes the whole width and the others stand below it. One button pauses them all.
 */
export function TripFilms({ title, films }: FilmSet) {
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  return (
    <section aria-labelledby="films-title" className="mt-20 md:mt-32 lg:mt-16">
      <div className="gutter mb-8 flex items-end justify-between gap-6 md:mb-12">
        <h2 id="films-title" className="type-title">
          {title}
        </h2>
        {playing && <FilmButton paused={paused} onClick={() => setPaused(!paused)} className="-me-3 shrink-0 text-ink-muted hover:text-ink" />}
      </div>
      <div className="grid grid-cols-2 gap-1 md:aspect-[337/144] md:grid-cols-[81fr_128fr_128fr] md:grid-rows-2">
        {films.map(({ film, ...photo }, i) => (
          <div
            key={photo.src}
            className={cn(
              "relative overflow-hidden bg-sand-200",
              i === 0 ? "row-span-3 md:row-span-2" : "aspect-video md:aspect-auto",
              i === 1 && "order-first col-span-2 md:order-none md:col-span-1",
            )}
          >
            <Photo image={photo} sizes={i === 1 ? "(min-width: 768px) 38vw, 100vw" : i === 0 ? "(min-width: 768px) 24vw, 50vw" : "(min-width: 768px) 38vw, 50vw"} />
            {film && <FilmVideo src={film} paused={paused} onPlaying={() => setPlaying(true)} />}
          </div>
        ))}
      </div>
    </section>
  );
}
