import Link from "next/link";
import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { Carousel } from "@/components/ui/Carousel";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n } from "@/lib/i18n/server";

export async function Activities() {
  const { t, locale, href } = await getI18n();
  const { activities } = await getCatalog(locale);
  if (!activities.length) return null;
  return (
    <section id="activities" aria-labelledby="activities-title" className="scroll-mt-16 pt-20 md:scroll-mt-20 md:pt-32">
      <Carousel
        label={t.home.activitiesLabel}
        title={
          <h2 id="activities-title" className="type-title">
            <Link href={href("/activities")}>{t.home.activitiesTitle}</Link>
          </h2>
        }
      >
        {activities.map((a) => (
          <li key={a.id} className="w-[72vw] max-w-[440px] shrink-0 snap-start sm:w-[42vw] lg:w-[27vw]">
            <ExperienceCard experience={a} listName="Activities" sizes="(min-width: 1024px) 480px, (min-width: 640px) 75vw, 130vw" />
          </li>
        ))}
      </Carousel>
    </section>
  );
}
