import { Check } from "lucide-react";
import { VehicleCard } from "@/components/cards/VehicleCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { vehicles } from "@/data/vehicles";

/** Service commitments shared by every vehicle (not equipment claims). */
const promises = ["Private — never shared", "Door-to-door service", "Local professional driver"];

export function Fleet() {
  return (
    <section id="fleet" aria-labelledby="fleet-title" className="scroll-mt-20 bg-sand-100 py-14 md:py-20">
      <div className="container-page">
        <SectionHeader
          id="fleet-title"
          title="Our fleet"
          description="Every transfer and day trip is made in one of our two black private vans."
        />
        <ul className="-mt-2 mb-7 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-ink md:mb-9">
          {promises.map((p) => (
            <li key={p} className="inline-flex items-center gap-2">
              <Check className="size-4 text-success" strokeWidth={2.5} aria-hidden />
              {p}
            </li>
          ))}
        </ul>
        <ul className="grid gap-5 md:grid-cols-2 md:gap-6">
          {vehicles.map((v) => (
            <li key={v.id}>
              <VehicleCard vehicle={v} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
