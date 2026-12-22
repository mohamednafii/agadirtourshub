import { findIndicativeTransfer, type Catalog } from "@/lib/catalog";
import type { Location, Transfer } from "@/types/catalog";
import { parsePair } from "./trip-url";

export interface TransferRoute {
  from: Location;
  to: Location;
  fromLabel: string;
  toLabel: string;
  /** Listed route covering this trip in either direction: gives the price and the duration. */
  listed: Transfer | null;
  /** The address is the listed route's own. */
  canonical: boolean;
}

/** The trip behind /transfers/[route]: a listed route, or any two places we serve. */
export function resolveTransfer(catalog: Catalog, slug: string): TransferRoute | null {
  const own = catalog.transfers.find((t) => t.slug === slug);
  const pair = own ? { fromId: own.fromLocationId, toId: own.toLocationId } : parsePair(slug);
  const from = catalog.locations.find((l) => l.id === pair?.fromId);
  const to = catalog.locations.find((l) => l.id === pair?.toId);
  if (!from || !to) return null;
  return {
    from,
    to,
    fromLabel: own?.fromLabel ?? from.shortName ?? from.name,
    toLabel: own?.toLabel ?? to.shortName ?? to.name,
    listed: own ?? findIndicativeTransfer(catalog, from.id, to.id) ?? null,
    canonical: Boolean(own),
  };
}
