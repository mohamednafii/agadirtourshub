import { ArrowRight } from "lucide-react";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { siteConfig } from "@/config/site";

const reasons = [
  {
    title: "Local expertise",
    text: "Our drivers and guides live and work in the Souss region. They know the roads, the realistic timings and the places worth stopping.",
  },
  {
    title: "Transparent pricing",
    text: "Transfers are priced per vehicle, not per person, and you see the price before you book — no surprises on the day.",
  },
  {
    title: "Everything in one place",
    text: "Airport transfers, day trips and activities in a single search, with clear details for every option.",
  },
  {
    title: `Real support, ${siteConfig.contact.supportHours}`,
    text: "Talk to a person who knows the region — before you travel, on the day, and after your trip.",
  },
];

export function WhyBook() {
  return (
    <section id="why" aria-labelledby="why-title" className="scroll-mt-20 bg-white py-14 md:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-sun-700">Why AgadirToursHub</p>
          <h2 id="why-title" className="text-h2 font-bold">
            Local know-how, with the ease of booking online.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-ink-muted md:text-[17px]">
            We’re an Agadir team building the simplest way to plan transport and experiences in southern Morocco.
          </p>
          <SearchTrigger
            prefill={{ tab: "transfers" }}
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-md bg-ocean-700 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-ocean-800"
          >
            Start planning
            <ArrowRight className="size-4" aria-hidden />
          </SearchTrigger>
        </div>
        <ol className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:col-span-7">
          {reasons.map((r, i) => (
            <li key={r.title} className="border-t-2 border-ocean-900 pt-5">
              <span className="font-display text-sm font-bold tabular-nums text-sun-700" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-2 text-lg font-bold">{r.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{r.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
