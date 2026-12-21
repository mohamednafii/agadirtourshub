import { DestinationCard } from "@/components/cards/DestinationCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { destinations } from "@/data/destinations";

export function Destinations() {
  const [feature, ...rest] = destinations;
  return (
    <section id="destinations" aria-labelledby="destinations-title" className="scroll-mt-20 bg-ocean-900 py-14 md:py-24">
      <div className="container-page">
        <SectionHeader
          id="destinations-title"
          tone="inverse"
          eyebrow="Explore destinations"
          title="From the Atlantic to the Atlas"
          description="Agadir is the gateway to southern Morocco. These are the places our travellers ask for most."
        />
        <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4 lg:grid-rows-[250px_250px]">
          <DestinationCard
            destination={feature}
            feature
            sizes="(min-width: 1024px) 900px, 135vw"
            className="col-span-2 aspect-[4/3] sm:aspect-[16/9] lg:row-span-2 lg:aspect-auto"
          />
          {rest.map((d) => (
            <DestinationCard
              key={d.id}
              destination={d}
              sizes="(min-width: 1024px) 450px, (min-width: 640px) 60vw, 80vw"
              className="aspect-square sm:aspect-[4/3] lg:aspect-auto"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
