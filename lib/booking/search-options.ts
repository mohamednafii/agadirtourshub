import type { Catalog } from "@/lib/catalog";
import type { Experience, ImageAsset } from "@/types/catalog";

export type OptionKind = "airport" | "city" | "area" | "attraction" | "excursion" | "activity";

export interface SearchOption {
  id: string;
  label: string;
  detail?: string;
  kind: OptionKind;
  image?: ImageAsset | null;
  /** Extra text matched by the filter but not displayed. */
  keywords?: string;
}

export interface SearchOptionGroup {
  id: string;
  label: string;
  options: SearchOption[];
}

/** "marrakech-city" → "marrakech city": the usual spelling is found in every language. */
const words = (slug: string) => slug.replace(/-/g, " ");

export function buildLocationGroups({ regions, locations }: Catalog): SearchOptionGroup[] {
  return regions.map((r) => ({
    id: r.id,
    label: r.name,
    options: locations
      .filter((l) => l.regionId === r.id)
      .map((l) => ({
        id: l.id,
        label: l.name,
        detail: l.kind === "airport" ? l.iata : l.detail,
        kind: l.kind,
        keywords: `${r.name} ${l.iata ?? ""} ${words(l.id)}`,
      })),
  }));
}

/** Every option opens a page. Typing a place finds the trips that go there. */
const option = (e: Experience): SearchOption => ({
  id: `exp:${e.id}`,
  label: e.title,
  image: e.image,
  keywords: `${e.location} ${words(e.slug)} ${words(e.destinationId)}`,
  kind: e.type,
});

export function buildTripGroups(kind: "excursions" | "activities", label: string, catalog: Catalog): SearchOptionGroup[] {
  return [{ id: kind, label, options: catalog[kind].map(option) }];
}

/** Accents, and the Arabic letters people type in more than one way, do not matter. */
const normalise = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

/**
 * Filters options by every query term, then ranks them so the option the
 * traveller is typing comes first: label prefix > word in label > any
 * metadata (region, IATA code, group name). Groups follow their best match.
 */
export function filterGroups(groups: SearchOptionGroup[], query: string): SearchOptionGroup[] {
  const q = normalise(query.trim());
  if (!q) return groups;
  const terms = q.split(/\s+/);

  const score = (o: SearchOption, g: SearchOptionGroup): number => {
    const label = normalise(o.label);
    const hay = normalise(`${o.label} ${o.detail ?? ""} ${o.keywords ?? ""} ${g.label}`);
    if (!terms.every((t) => hay.includes(t))) return -1;
    if (label.startsWith(q)) return 3;
    if (label.split(/[\s-]+/).some((w) => w.startsWith(terms[0]))) return 2;
    if (label.includes(terms[0])) return 1;
    return 0;
  };

  return groups
    .map((g) => {
      const ranked = g.options
        .map((o, i) => ({ o, i, s: score(o, g) }))
        .filter((x) => x.s >= 0)
        .sort((a, b) => b.s - a.s || a.i - b.i);
      return { group: { ...g, options: ranked.map((x) => x.o) }, best: ranked[0]?.s ?? -1 };
    })
    .filter((x) => x.best >= 0)
    .map((x, i) => ({ ...x, i }))
    .sort((a, b) => b.best - a.best || a.i - b.i)
    .map((x) => x.group);
}

export function findOption(groups: SearchOptionGroup[], id: string | null): SearchOption | undefined {
  if (!id) return undefined;
  for (const g of groups) {
    const o = g.options.find((x) => x.id === id);
    if (o) return o;
  }
  return undefined;
}
