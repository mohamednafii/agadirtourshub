import { House, MapPin, Van } from "lucide-react";
import type { ReactNode } from "react";
import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";
import { getI18n } from "@/lib/i18n/server";
import type { ImageAsset, ItineraryStop } from "@/types/catalog";
import { TripPanel } from "./TripPanel";
import type { TripSubject } from "./subject";

/**
 * Frame of every trip page. The panel with the date, the group and the price
 * hangs over the photo and stays in view next to the plan.
 *
 * Tall photos come with `sides`: on desktop they stand next to each other
 * instead of being enlarged to the width of the page.
 */
export async function TripFrame({ image, sides = [], title, facts, subject, children }: { image: ImageAsset | null; sides?: ImageAsset[]; title: ReactNode; facts: ReactNode; subject: TripSubject; children: ReactNode }) {
  const { t, locale } = await getI18n();
  // A long name in the big letters would climb over the menu, sooner in Arabic: its letters are wider and taller.
  const long = typeof title === "string" && title.length > (locale === "ar" ? 22 : 32);
  return (
    <>
      <header className="relative isolate -mt-16 flex h-[62svh] max-h-[960px] min-h-[420px] flex-col justify-end overflow-hidden bg-ink md:-mt-20 lg:h-[82svh] lg:min-h-[600px]">
        {image && (
          <div className="absolute inset-0 -z-10 flex">
            <div className="relative flex-1 overflow-hidden">
              <Photo image={image} priority sizes={sides.length ? "(min-width: 1024px) 40vw, 100vw" : "(min-width: 1024px) 110vw, 150vw"} className="hero-settle" controlClassName="top-[72px] md:top-[88px]" />
            </div>
            {sides.map((s) => (
              <div key={s.src} className="relative hidden flex-1 overflow-hidden lg:block">
                <Photo image={s} sizes="40vw" className="hero-settle" />
              </div>
            ))}
          </div>
        )}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/50 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/5 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        <div className={cn("gutter pb-8 text-white md:pb-14 lg:pe-[500px]", sides.length > 0 && "lg:pb-10")}>
          {/* Next to each other, the tall photos have their subject in the middle: keep the text low. */}
          <h1 className={cn("type-poster text-white", long ? "max-w-[18ch] text-[clamp(2.75rem,5.8vw,6.5rem)]" : "max-w-[12ch] text-[clamp(3.25rem,8.4vw,8.5rem)]", sides.length > 0 && "lg:text-[clamp(4rem,5.6vw,6.5rem)]")}>{title}</h1>
          <p className={cn("mt-6 text-[17px] font-medium leading-relaxed md:mt-8 md:text-xl", sides.length > 0 && "lg:mt-5 lg:[&>span]:ms-6 lg:[&>span]:inline")}>{facts}</p>
        </div>
      </header>

      <div className="gutter lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16 lg:pb-16 xl:gap-24">
        <aside aria-label={t.trip.datePrice} className="relative z-20 pt-8 lg:order-2 lg:-mt-[min(58svh,480px)] lg:pt-0">
          <div className="lg:sticky lg:top-24">
            <TripPanel subject={subject} />
          </div>
        </aside>
        <div className="min-w-0 pt-16 lg:pt-24">{children}</div>
      </div>
    </>
  );
}

/** The story in one paragraph, then the rest in small. */
export async function TripLead({ paragraphs }: { paragraphs: string[] }) {
  const { t } = await getI18n();
  const [lead, ...rest] = paragraphs;
  return (
    <section aria-label={t.trip.overview}>
      <p className="max-w-[24em] text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)] font-medium leading-[1.2] tracking-[-0.022em]">{lead}</p>
      {rest.map((p) => (
        <p key={p} className="mt-6 max-w-[60ch] text-[17px] leading-relaxed text-ink-muted md:text-lg">
          {p}
        </p>
      ))}
    </section>
  );
}

const SIGNS = { pickup: Van, dropoff: House, stop: MapPin };

/**
 * The plan of the day on one line, from the pickup to the way back: the time, the place and its photo.
 */
export function TripSteps({ title, note, steps }: { title: string; note?: string; steps: ItineraryStop[] }) {
  if (!steps.length) return null;
  return (
    <section aria-labelledby="plan-title" className="pt-20 md:pt-28">
      <h2 id="plan-title" className="type-title">
        {title}
      </h2>
      {note && <p className="mt-4 text-[17px] text-ink-muted">{note}</p>}
      <ol className="mt-9 md:mt-14">
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          const Sign = SIGNS[s.kind ?? "stop"];
          // "10:15" goes in front of the name; a moment ("Sunset") stays above it.
          const clock = s.time && /\d/.test(s.time);
          return (
            <li key={`${s.title}-${i}`} className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 sm:gap-x-7">
              {steps.length > 1 && (
                <span aria-hidden className={cn("absolute start-[20px] w-1 bg-brand", i === 0 ? "top-[22px]" : "top-0", last ? "h-[22px]" : "bottom-0")} />
              )}
              <span aria-hidden className={cn("relative flex size-11 items-center justify-center rounded-full border-[3px] border-brand", s.kind ? "bg-brand text-white" : "bg-white text-ink")}>
                <Sign className="size-5" strokeWidth={1.75} />
              </span>
              <div className={cn(!last && "pb-11 md:pb-14", s.image && "sm:grid sm:grid-cols-[1fr_1.05fr] sm:gap-8")}>
                <div>
                  {s.time && !clock && <p className="mb-1 text-[15px] text-ink-muted">{s.time}</p>}
                  <h3 className="type-heading pt-1.5">
                    {clock && (
                      <>
                        <span className="tabular-nums">{s.time}</span>
                        <span aria-hidden> — </span>
                      </>
                    )}
                    {s.title}
                  </h3>
                  {s.description && <p className="mt-2 max-w-[46ch] text-[17px] leading-relaxed text-ink-muted">{s.description}</p>}
                </div>
                {s.image && (
                  <div className="relative mt-5 aspect-[3/2] overflow-hidden bg-sand-200 sm:mt-0">
                    <Photo image={s.image} sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 90vw" />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export async function TripFacts({ lists }: { lists: { title: string; items?: string[] }[] }) {
  const shown = lists.filter((l) => l.items?.length);
  if (!shown.length) return null;
  const { t } = await getI18n();
  return (
    <section aria-label={t.trip.practical} className="mt-16 grid gap-10 border-t border-line pt-12 sm:grid-cols-2 md:mt-20 xl:grid-cols-3">
      {shown.map((l) => (
        <div key={l.title}>
          <h2 className="type-heading">{l.title}</h2>
          <ul className="mt-5 space-y-2.5 text-[17px] leading-relaxed text-ink-muted">
            {l.items!.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** Two or three photos, edge to edge. */
export function TripPhotos({ photos }: { photos: ImageAsset[] }) {
  const shown = photos.slice(0, 3);
  if (!shown.length) return null;
  return (
    <div className={cn("mt-20 grid gap-1 md:mt-32 lg:my-16", shown.length === 2 && "md:grid-cols-2", shown.length === 3 && "md:grid-cols-3")}>
      {shown.map((p) => (
        <div key={p.src} className={cn("relative overflow-hidden bg-sand-200", shown.length === 1 ? "aspect-[4/3] lg:aspect-[21/9]" : "aspect-[4/3] md:aspect-auto md:h-[72svh] md:max-h-[820px]")}>
          <Photo image={p} sizes={shown.length === 1 ? "100vw" : "(min-width: 768px) 75vw, 100vw"} />
        </div>
      ))}
    </div>
  );
}
