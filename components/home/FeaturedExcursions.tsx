import { ExperienceCard } from "@/components/cards/ExperienceCard";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getCatalog } from "@/lib/catalog/server";

export async function FeaturedExcursions() {
  const { excursions } = await getCatalog();
  return (
    <section id="excursions" aria-labelledby="excursions-title" className="scroll-mt-20 py-14 md:py-20">
      <div className="container-page">
        <SectionHeader
          id="excursions-title"
          title="Unforgettable experiences beyond Agadir"
          description="Day trips into the Atlas foothills, along the Atlantic coast and to Morocco’s great cities."
          action={
            <SearchTrigger
              prefill={{ tab: "excursions" }}
              className="inline-flex h-11 items-center rounded-md border border-line-strong bg-white px-4 text-[15px] font-semibold text-ocean-900 transition-colors hover:border-ocean-600 hover:bg-ocean-50"
            >
              Find an excursion
            </SearchTrigger>
          }
        />
        <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 scrollbar-none sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 xl:grid-cols-4">
          {excursions.map((e) => (
            <li key={e.id} className="w-[82%] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none">
              <ExperienceCard
                experience={e}
                listName="Featured excursions"
                sizes="(min-width: 1280px) 450px, (min-width: 768px) 75vw, 125vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
