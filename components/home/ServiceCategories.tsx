import { ArrowRight, Compass, Plane, Sparkles } from "lucide-react";
import Image from "next/image";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getCatalog } from "@/lib/catalog/server";
import { locations } from "@/data/locations";

function buildServices(excursionCount: number, activityCount: number) {
  return [
  {
    href: "#transfers",
    title: "Airport transfers",
    text: "Private, door-to-door rides from Agadir Al Massira and across the region.",
    meta: `${locations.length} pickup & drop-off points`,
    icon: Plane,
    image: { src: "/images/transfers/peugeot-traveller-sunset-transfer.webp", alt: "Black Peugeot Traveller with its door open, ready for pickup at sunset", focus: "74% 55%" },
  },
  {
    href: "#excursions",
    title: "Excursions & day trips",
    text: "Mountains, medinas and the Atlantic coast, with pickup from your hotel.",
    meta: `${excursionCount} day trips`,
    icon: Compass,
    image: { src: "/images/destinations/paradise-valley-rock-pools.webp", alt: "Waterfalls and turquoise rock pools in Paradise Valley", focus: "56% 45%" },
  },
  {
    href: "#activities",
    title: "Activities & experiences",
    text: "Quad biking, surfing, camel and horse rides around Agadir.",
    meta: `${activityCount} activities`,
    icon: Sparkles,
    image: { src: "/images/destinations/taghazout-surf-village.webp", alt: "Surfers catching waves off the beach at Taghazout", focus: "30% 50%" },
  },
  ];
}

export async function ServiceCategories() {
  const { excursions, activities } = await getCatalog();
  const services = buildServices(excursions.length, activities.length);
  return (
    <section aria-labelledby="services-title" className="container-page py-14 md:py-20">
      <SectionHeader
        id="services-title"
        title="Everything for your trip, in one place"
        description="From the moment you land to your last sunset in Morocco — choose where to start."
      />
      <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
        {services.map(({ href, title, text, meta, icon: Icon, image }) => (
          <li key={href}>
            <a
              href={href}
              className="group relative isolate flex aspect-[16/11] flex-col justify-end overflow-hidden rounded-lg bg-ocean-800 p-5 text-white shadow-card sm:aspect-[16/9] md:aspect-[4/3.3] lg:p-6"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 1280px) 660px, (min-width: 768px) 55vw, 140vw"
                className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                style={{ objectPosition: image.focus }}
              />
              <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ocean-950/90 via-ocean-950/40 to-ocean-950/5" />
              <span className="mb-auto inline-flex size-10 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-[2px]">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-sun-400">{meta}</span>
              <span className="mt-1 flex items-center justify-between gap-3">
                <span className="font-display text-xl font-bold md:text-[22px]">{title}</span>
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-ocean-900 transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-[18px]" aria-hidden />
                </span>
              </span>
              <span className="mt-1.5 max-w-[34ch] text-sm leading-relaxed text-white/80">{text}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
