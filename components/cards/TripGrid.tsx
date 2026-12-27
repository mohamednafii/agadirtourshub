import { cn } from "@/lib/cn";
import type { Experience } from "@/types/catalog";
import { ExperienceCard } from "./ExperienceCard";

/** Every trip of a listing page. Rows of three; what is left over opens the page, larger: 5 = 2 large + 3. */
export function TripGrid({ trips, listName }: { trips: Experience[]; listName: string }) {
  const large = trips.length % 3;
  return (
    <ul className="gutter grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-6 lg:gap-x-5 lg:gap-y-16">
      {trips.map((e, i) => (
        <li key={e.id} className={cn(i >= large ? "lg:col-span-2" : large === 2 ? "lg:col-span-3" : "sm:col-span-2 lg:col-span-6")}>
          <ExperienceCard
            experience={e}
            listName={listName}
            priority={i === 0}
            frameClassName={i < large ? (large === 2 ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[21/9]") : undefined}
            sizes={i < large ? "(min-width: 1024px) 60vw, (min-width: 640px) 60vw, 110vw" : "(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 110vw"}
          />
        </li>
      ))}
    </ul>
  );
}
