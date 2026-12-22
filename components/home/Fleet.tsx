import Image from "next/image";
import { vehicles } from "@/data/vehicles";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";

/** The two vans, large. Capacity appears once the business confirms it (data/vehicles.ts). */
export async function Fleet() {
  const { t, locale, fill, count } = await getI18n();
  return (
    <section id="fleet" aria-label={t.home.vehicles} className="scroll-mt-20 pt-4 lg:pt-0">
      <ul className="grid md:grid-cols-2">
        {vehicles.map((v) => {
          const specs = [
            v.passengers && fill(t.home.seats, v.passengers),
            v.luggage !== null && count(t.home.suitcases, v.luggage),
          ].filter(Boolean);
          return (
            <li key={v.id} className="group relative aspect-[4/3] overflow-hidden bg-ink">
              <Image
                src={v.image.src}
                alt={translate(locale, v.image.alt)}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.03]"
                style={{ objectPosition: v.image.focus }}
              />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/65 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-4 p-5 text-white md:p-7">
                <h3 className="type-heading text-white">{v.name}</h3>
                {specs.length > 0 && <p className="text-[15px]">{specs.join(", ")}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
