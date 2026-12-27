import { Photo } from "@/components/ui/Photo";
import { InlinePrice } from "@/components/ui/Price";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { experienceHref } from "@/lib/catalog";
import { getI18n } from "@/lib/i18n/server";
import type { Experience } from "@/types/catalog";

/**
 * Day trips as a wall of full-height photos, edge to edge. On desktop the
 * panel under the cursor (or keyboard focus) opens up; on phones the row
 * swipes. Everything readable is always visible — hover only shows more photo.
 */
export async function TripStage({ trips, listName }: { trips: Experience[]; listName: string }) {
  const { t, duration, href } = await getI18n();
  return (
    <ul className="flex snap-x snap-mandatory overflow-x-auto scrollbar-none">
      {trips.map((e) => {
        const item = { id: e.id, name: e.title, list: listName, category: e.type };
        return (
          <li
            key={e.id}
            className="group relative isolate h-[72svh] max-h-[860px] min-h-[480px] w-[82vw] shrink-0 snap-start overflow-hidden bg-ink sm:w-[46vw] lg:h-[74svh] lg:w-auto lg:min-w-[240px] lg:flex-1 lg:transition-[flex-grow] lg:duration-700 lg:ease-out-soft lg:hover:grow-[2.4] lg:has-[:focus-visible]:grow-[2.4]"
          >
            {e.image && (
              <Photo image={e.image} sizes="(min-width: 1024px) 1150px, 180vw" className="-z-10" />
            )}
            <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-7 lg:px-5 2xl:px-7">
              <div className="lg:w-[230px]">
                <h3 className="text-[2.125rem] leading-[0.98] tracking-[-0.03em] text-white [font-stretch:80%] md:text-[2.5rem]">
                  <TrackedLink stretched href={href(experienceHref(e))} item={item} className="text-start outline-offset-8">
                    {e.title}
                  </TrackedLink>
                </h3>
                <p className="mt-4 text-[15px] font-medium">
                  {duration(e.duration)}
                  <br />
                  <InlinePrice pricing={e.pricing} />
                  {e.type === "excursion" && e.pickup && <span className="block">{t.trip.pickupIncluded}</span>}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
