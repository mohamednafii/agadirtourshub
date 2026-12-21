import { ArrowRight, Check, ChevronRight, Clock3, Info, MapPin, Sunset, UserRound, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { PhotoSlotImage } from "@/components/ui/PhotoSlotImage";
import { Price } from "@/components/ui/Price";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/format";
import { excursionStructuredData, jsonLd } from "@/lib/seo/structured-data";
import { MobileBookBar } from "./MobileBookBar";
import { PresetExcursionSearch } from "./PresetExcursionSearch";
import type { DetailedExperience, Experience } from "@/types/catalog";

/**
 * Template for every excursion page (/excursions/[slug]). All content comes
 * from the excursion's `details` in data/experiences.ts — adding an excursion
 * there creates its page; no per-excursion code.
 */
export function ExcursionView({ excursion: e, others }: { excursion: DetailedExperience; others: Experience[] }) {
  const d = e.details;
  const path = `/excursions/${e.slug}`;
  const prefill = { tab: "excursions" as const, query: `exp:${e.id}` };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(excursionStructuredData(e, path)) }} />

      <div className="container-page pb-16 pt-5 md:pb-24 md:pt-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-[13px] text-ink-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li className="flex items-center gap-1">
              <Link href="/" className="hover:text-ocean-700 hover:underline">Home</Link>
              <ChevronRight className="size-3.5 shrink-0" aria-hidden />
            </li>
            <li className="flex items-center gap-1">
              <Link href="/#excursions" className="hover:text-ocean-700 hover:underline">Excursions</Link>
              <ChevronRight className="size-3.5 shrink-0" aria-hidden />
            </li>
            <li aria-current="page" className="font-medium text-ink">{e.title}</li>
          </ol>
        </nav>

        <header className="mb-6">
          <p className="flex items-center gap-1 text-[13px] font-semibold uppercase tracking-[0.12em] text-sun-700">
            <MapPin className="size-3.5" aria-hidden />
            {e.location}
          </p>
          <h1 className="mt-2 text-h2 font-bold md:text-[clamp(2rem,1.4rem+1.6vw,2.75rem)]">{e.title}</h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-muted md:text-[17px]">{e.summary}</p>
        </header>

        <Gallery excursion={e} />

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
          <div className="min-w-0 space-y-12">
            <Section id="overview" title="Overview">
              <div className="space-y-4 text-[16px] leading-relaxed text-ink">
                {d.overview.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Section>

            <Section id="highlights" title="What you’ll do">
              <ul className="grid gap-3.5 sm:grid-cols-2 sm:gap-3">
                {d.highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-[15px] sm:rounded-md sm:border sm:border-line sm:bg-white sm:p-3.5 sm:shadow-xs">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-ocean-50 text-ocean-700">
                      <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="itinerary" title="Itinerary">
              <Itinerary excursion={e} />
            </Section>

            <Section id="included" title="What’s included">
              <div className="grid gap-6 sm:grid-cols-2">
                <IncludeList items={d.included} kind="yes" />
                {d.notIncluded && d.notIncluded.length > 0 && <IncludeList items={d.notIncluded} kind="no" />}
              </div>
            </Section>

            {d.goodToKnow && d.goodToKnow.length > 0 && (
              <Section id="good-to-know" title="Good to know">
                <ul className="space-y-2.5 rounded-lg bg-sand-100 p-5 text-[15px] leading-relaxed">
                  {d.goodToKnow.map((g) => (
                    <li key={g} className="flex gap-3">
                      <Info className="mt-0.5 size-[18px] shrink-0 text-ocean-700" aria-hidden />
                      {g}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>

          <aside aria-label="Price and booking" className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
              {e.pricing ? (
                <Price pricing={e.pricing} size="lg" stacked />
              ) : (
                <p className="leading-tight">
                  <span className="block text-[13px] text-ink-muted">Price</span>
                  <span className="font-display text-2xl font-bold text-ocean-900">On request</span>
                </p>
              )}

              <ul className="mt-5 space-y-3 border-t border-line pt-5 text-[15px]">
                <Fact icon={<Clock3 className="size-[18px]" aria-hidden />} label="Duration" value={formatDuration(e.duration)} />
                {d.schedule && <Fact icon={<Sunset className="size-[18px]" aria-hidden />} label="Schedule" value={d.schedule} />}
                {e.pickup && <Fact icon={<UserRound className="size-[18px]" aria-hidden />} label="Pickup" value={e.pickup} />}
              </ul>

              <SearchTrigger
                prefill={prefill}
                item={{ id: e.id, name: e.title, list: "Excursion page", category: e.type }}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-sun-500 px-6 font-display text-[15px] font-bold text-ocean-950 shadow-xs transition-colors hover:bg-sun-600"
              >
                Check availability
                <ArrowRight className="size-4" aria-hidden />
              </SearchTrigger>
            </div>
          </aside>
        </div>

        <section aria-labelledby="book-title" className="relative isolate mt-16 overflow-hidden rounded-xl bg-ocean-900 px-4 py-8 shadow-panel sm:px-6 md:mt-20 md:p-10">
          <Image
            src="/images/hero/agadir-bay-sunset-panorama.webp"
            alt=""
            fill
            sizes="(min-width: 1280px) 1216px, 100vw"
            className="-z-10 object-cover object-[50%_58%]"
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-ocean-950/45" />
          <h2 id="book-title" className="mb-6 text-h2 font-bold text-white [text-shadow:0_2px_20px_rgb(4_26_45/0.4)]">
            Check availability
          </h2>
          <PresetExcursionSearch excursionId={e.id} />
          <BookingSearch />
        </section>

        {others.length > 0 && (
          <section aria-labelledby="more-title" className="mt-16 md:mt-20">
            <h2 id="more-title" className="mb-8 text-h2 font-bold">More excursions from Agadir</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {others.slice(0, 3).map((x) => (
                <li key={x.id}>
                  <ExperienceCard experience={x} listName="More excursions" sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <MobileBookBar excursion={e} />
    </>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="mb-5 text-[22px] font-bold md:text-2xl">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Main photo plus up to four gallery photos; empty slots show placeholders. */
function Gallery({ excursion: e }: { excursion: DetailedExperience }) {
  const thumbs = e.details.gallery.slice(0, 4);
  return (
    <div className="grid gap-2 md:h-[440px] md:grid-cols-4 md:grid-rows-2 lg:h-[480px]">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-sand-200 md:col-span-2 md:row-span-2 md:aspect-auto">
        <PhotoSlotImage
          image={e.image}
          hint={e.imageHint ?? e.title}
          sizes="(min-width: 1280px) 620px, (min-width: 768px) 50vw, 100vw"
          preload
        />
      </div>
      {thumbs.length > 0 && (
        <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 scrollbar-none sm:-mx-6 sm:scroll-px-6 sm:px-6 md:col-span-2 md:row-span-2 md:mx-0 md:grid md:grid-cols-2 md:grid-rows-2 md:overflow-visible md:px-0">
          {thumbs.map((slot) => (
            <li key={slot.hint} className="relative aspect-[4/3] w-[42%] shrink-0 snap-start overflow-hidden rounded-lg bg-sand-200 md:aspect-auto md:w-auto">
              <PhotoSlotImage image={slot.image} hint={slot.hint} compact sizes="(min-width: 1280px) 300px, (min-width: 768px) 25vw, 42vw" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Vertical timeline: pickup, the excursion's stops, drop-off. */
function Itinerary({ excursion: e }: { excursion: DetailedExperience }) {
  const stops = [
    { title: "Pickup", description: "Your driver meets you at your hotel or accommodation.", edge: true },
    ...e.details.itinerary.map((s) => ({ ...s, edge: false })),
    { title: "Drop-off", description: "Back to your hotel or accommodation.", edge: true },
  ];
  return (
    <ol className="relative">
      {stops.map((s, i) => {
        const last = i === stops.length - 1;
        return (
          <li key={`${s.title}-${i}`} className="relative flex gap-4 pb-7 last:pb-0">
            {!last && <span aria-hidden className="absolute left-[15px] top-8 bottom-0 w-px bg-line-strong" />}
            <span
              aria-hidden
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold",
                s.edge ? "bg-ocean-900 text-white" : "border-2 border-ocean-700 bg-white text-ocean-800",
              )}
            >
              {s.edge ? <MapPin className="size-4" /> : i}
            </span>
            <div className="min-w-0 pt-1">
              <h3 className="flex flex-wrap items-baseline gap-x-2 text-[16px] font-semibold leading-snug">
                {s.title}
                {"time" in s && s.time && <span className="text-[13px] font-medium text-sun-700">{s.time}</span>}
              </h3>
              {s.description && <p className="mt-1 text-[15px] leading-relaxed text-ink-muted">{s.description}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function IncludeList({ items, kind }: { items: string[]; kind: "yes" | "no" }) {
  const yes = kind === "yes";
  return (
    <div>
      <h3 className="mb-3 text-[15px] font-semibold">{yes ? "Included" : "Not included"}</h3>
      <ul className="space-y-2.5 text-[15px]">
        {items.map((it) => (
          <li key={it} className="flex gap-2.5">
            {yes ? (
              <Check className="mt-0.5 size-[18px] shrink-0 text-success" aria-hidden />
            ) : (
              <X className="mt-0.5 size-[18px] shrink-0 text-ink-subtle" aria-hidden />
            )}
            <span className={yes ? "text-ink" : "text-ink-muted"}>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 text-ocean-700">{icon}</span>
      <span>
        <span className="block text-[13px] text-ink-muted">{label}</span>
        <span className="font-medium text-ink">{value}</span>
      </span>
    </li>
  );
}
