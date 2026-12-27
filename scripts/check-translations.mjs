/**
 * Lists the catalogue texts that have no translation in data/translations.ts.
 *
 *   npm run check-translations                          the built-in content (/data)
 *   npm run check-translations -- http://localhost:3000 plus what a running site
 *                                                       serves from the admin database
 */
import { ACTIVITY_PAGES } from "../data/activity-pages.ts";
import { activities, excursions } from "../data/experiences.ts";
import { faqItems } from "../data/faq.ts";
import { locations, regions } from "../data/locations.ts";
import { filmSets, ownPhotos, photos } from "../data/photos.ts";
import { popularTransfers } from "../data/transfers.ts";
import { translations } from "../data/translations.ts";

const site = process.argv[2];
const live = site ? await (await fetch(new URL("/api/public/catalog", site))).json() : { excursions: [], activities: [], transfers: [] };

const texts = new Map();
// "10:15" is written the same way everywhere.
const add = (where, ...list) => list.flat().forEach((t) => t && !/^\d{1,2}:\d{2}$/.test(t) && texts.set(t, where));

for (const e of [...excursions, ...activities, ...live.excursions, ...live.activities]) {
  const d = e.details;
  add(`${e.type} ${e.id}`, e.title, e.location, e.summary, e.pickup, e.highlight, d?.overview, d?.highlights, d?.included, d?.notIncluded, d?.goodToKnow, d?.schedule);
  d?.itinerary.forEach((s) => add(`${e.type} ${e.id}`, s.title, s.description, s.time));
}
for (const [id, p] of Object.entries(ACTIVITY_PAGES)) {
  add(`activity ${id}`, p.overview, p.included, p.notIncluded, p.goodToKnow, p.schedule);
  p.itinerary.forEach((s) => add(`activity ${id}`, s.title, s.description, s.time));
}
for (const t of [...popularTransfers, ...live.transfers]) add(`transfer ${t.id}`, t.fromLabel, t.toLabel);
regions.forEach((r) => add("region", r.name));
locations.forEach((l) => add("location", l.name, l.shortName, l.iata === l.detail ? null : l.detail));
Object.values({ ...photos, ...ownPhotos }).forEach((p) => add("photo", p.alt));
Object.values(filmSets).forEach((s) => add("films", s.title, s.films.map((f) => f.alt)));
faqItems.forEach((f) => add("faq", f.question, f.answer));

// Same rules as lib/i18n/translate.ts.
const key = (text) => text.trim().replace(/\s+/g, " ").replace(/'/g, "’");
const plain = (text) => text.replace(/[\s\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+$/u, "");
const known = new Set(Object.keys(translations).map(key));

const missing = [...texts].filter(([t]) => !known.has(key(t)) && !known.has(key(plain(t))));
const incomplete = Object.entries(translations).filter(([, row]) => row.length !== 3 || row.some((t) => !t.trim()));
const seen = new Set([...texts.keys()].map((t) => key(plain(t))));
const unused = [...known].filter((k) => !seen.has(k));

console.log(`${texts.size} texts, ${missing.length} without translation, ${incomplete.length} incomplete, ${unused.length} translations not used.`);
missing.forEach(([t, where]) => console.log(`  missing  [${where}] ${t}`));
incomplete.forEach(([t]) => console.log(`  incomplete  ${t}`));
unused.forEach((t) => console.log(`  not used  ${t}`));
process.exitCode = missing.length || incomplete.length ? 1 : 0;
