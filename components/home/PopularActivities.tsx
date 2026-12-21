import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { Carousel } from "@/components/ui/Carousel";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getCatalog } from "@/lib/catalog/server";

export async function PopularActivities() {
  const { activities } = await getCatalog();
  return (
    <section id="activities" aria-labelledby="activities-title" className="scroll-mt-20 border-y border-line bg-white py-14 md:py-20">
      <div className="container-page">
        <SectionHeader
          id="activities-title"
          title="Make the most of your time in Agadir"
          description="Outdoor adventures on the beaches, dunes and waves around the bay."
          className="md:pr-28"
        />
        <Carousel label="Activities in Agadir">
          {activities.map((a) => (
            <li key={a.id} className="w-[72%] max-w-[300px] shrink-0 snap-start sm:w-[44%] lg:w-[calc((100%-3rem)/4)] lg:max-w-none">
              <ExperienceCard
                experience={a}
                variant="compact"
                listName="Popular activities"
                sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 44vw, 72vw"
              />
            </li>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
