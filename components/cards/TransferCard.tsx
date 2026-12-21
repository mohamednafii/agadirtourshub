import { ArrowRight, Car, Clock3, Plane, Route } from "lucide-react";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { Price } from "@/components/ui/Price";
import { getVehicle } from "@/data/vehicles";
import { formatMinutes } from "@/lib/format";
import type { Transfer } from "@/types/catalog";

export function TransferCard({ transfer }: { transfer: Transfer }) {
  const fleet = transfer.vehicles.map(getVehicle);
  // Capacity is shown only once every vehicle's seat count is confirmed.
  const capacities = fleet.map((v) => v.passengers?.max ?? null);
  const maxPax = capacities.every((c) => c !== null) ? Math.max(...(capacities as number[])) : null;
  const KindIcon = transfer.kind === "airport" ? Plane : Car;
  const name = `${transfer.fromLabel} to ${transfer.toLabel}`;

  return (
    <article className="group relative flex h-full flex-col rounded-lg border border-line bg-white p-5 shadow-xs transition-[box-shadow,border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-sm bg-ocean-50 px-2 py-1 text-xs font-semibold text-ocean-700">
          <KindIcon className="size-3.5" aria-hidden />
          {transfer.kind === "airport" ? "Airport transfer" : "Private transfer"}
        </span>
        <span className="text-xs font-medium tabular-nums text-ink-muted">≈ {transfer.distanceKm} km</span>
      </div>

      <h3 className="sr-only">{name}</h3>
      <ol className="relative mt-5 space-y-4" aria-hidden>
        <span className="absolute bottom-[22px] left-[5px] top-[22px] border-l-2 border-dotted border-ocean-200" />
        <li className="relative flex items-start gap-3.5">
          <span className="mt-[18px] size-3 shrink-0 rounded-full border-2 border-ocean-700 bg-white" />
          <span>
            <span className="block text-xs text-ink-muted">From</span>
            <span className="block font-display text-[17px] font-semibold text-ocean-900">{transfer.fromLabel}</span>
          </span>
        </li>
        <li className="relative flex items-start gap-3.5">
          <span className="mt-[18px] size-3 shrink-0 rounded-full bg-sun-500 ring-2 ring-white" />
          <span>
            <span className="block text-xs text-ink-muted">To</span>
            <span className="block font-display text-[17px] font-semibold text-ocean-900">{transfer.toLabel}</span>
          </span>
        </li>
      </ol>

      <ul className="mb-5 mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-ink-muted">
        <li className="inline-flex items-center gap-1.5">
          <Clock3 className="size-4 text-ocean-700" aria-hidden />≈ {formatMinutes(transfer.duration.minMinutes)}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <Route className="size-4 text-ocean-700" aria-hidden />
          {fleet.map((v) => v.name).join(" or ")}
          {maxPax !== null && ` · up to ${maxPax}`}
        </li>
      </ul>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
        <Price pricing={transfer.pricing} stacked />
        <SearchTrigger
          stretched
          prefill={{ tab: "transfers", transfer: { pickupId: transfer.fromLocationId, dropoffId: transfer.toLocationId } }}
          item={{ id: transfer.id, name, list: "Popular transfers", category: "transfer" }}
          aria-label={`View options: ${name}`}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-ocean-700 px-3.5 text-sm font-semibold text-ocean-700 transition-colors group-hover:bg-ocean-700 group-hover:text-white"
        >
          View options
          <ArrowRight className="size-4" aria-hidden />
        </SearchTrigger>
      </div>
    </article>
  );
}
