import type { Metadata } from "next";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { HubPage } from "@/components/hub/HubPage";
import { getCatalog } from "@/lib/catalog/server";
import { cn } from "@/lib/cn";
import { getLocale } from "@/lib/i18n/server";
import { hubMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return hubMetadata(await getLocale(), "activities");
}

export default async function ActivitiesPage() {
  const { activities } = await getCatalog(await getLocale());
  // Rows of three; what is left over opens the page, larger: 5 = 2 large + 3.
  const large = activities.length % 3;
  return (
    <HubPage hub="activities">
      <ul className="gutter grid gap-x-4 gap-y-12 sm:grid-cols-2 lg:grid-cols-6 lg:gap-x-5 lg:gap-y-16">
        {activities.map((a, i) => (
          <li key={a.id} className={cn(i >= large ? "lg:col-span-2" : large === 2 ? "lg:col-span-3" : "sm:col-span-2 lg:col-span-6")}>
            <ExperienceCard
              experience={a}
              listName="Activities"
              priority={i === 0}
              frameClassName={i < large ? (large === 2 ? "aspect-[4/5]" : "aspect-[4/5] sm:aspect-[21/9]") : undefined}
              sizes={i < large ? "(min-width: 1024px) 60vw, (min-width: 640px) 60vw, 110vw" : "(min-width: 1024px) 40vw, (min-width: 640px) 60vw, 110vw"}
            />
          </li>
        ))}
      </ul>
    </HubPage>
  );
}
