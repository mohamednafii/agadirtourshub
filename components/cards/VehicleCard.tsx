import { Briefcase, Users } from "lucide-react";
import Image from "next/image";
import type { Vehicle } from "@/types/catalog";

export function VehicleCard({ vehicle: v }: { vehicle: Vehicle }) {
  const specs = [
    v.passengers && { icon: Users, label: `${v.passengers.min}–${v.passengers.max} passengers` },
    v.luggage !== null && { icon: Briefcase, label: `Up to ${v.luggage} suitcases` },
  ].filter(Boolean) as { icon: typeof Users; label: string }[];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-card ring-1 ring-line">
      <div className="relative aspect-[3/2] overflow-hidden bg-ocean-900">
        <Image
          src={v.image.src}
          alt={v.image.alt}
          fill
          sizes="(min-width: 1280px) 620px, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          style={{ objectPosition: v.image.focus ?? "50% 50%" }}
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h3 className="text-xl font-bold md:text-[22px]">{v.name}</h3>
          <p className="mt-1 text-[15px] text-ink-muted">{v.tagline}</p>
        </div>
        {specs.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {specs.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-sm bg-ocean-50 px-2 py-1 text-[13px] font-semibold text-ocean-800">
                <Icon className="size-4" aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
