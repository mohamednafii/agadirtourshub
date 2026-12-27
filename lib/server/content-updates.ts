import type { PoolConnection } from "mysql2/promise";
import { excursions } from "@/data/experiences";
import type { Experience } from "@/types/catalog";
import { execute, jsonColumn, query, transaction } from "./db";
import { env } from "./env";
import type { ExperienceRow } from "./serialize";

/**
 * New content for a database that is already in use.
 *
 * A new database gets its content from database/02_seed.sql. When the website later
 * comes with new excursions, they are added here, once, when the server starts
 * (instrumentation.ts). From then on the admin is the only place where they change.
 *
 * Two rules:
 * - what the business has changed in the admin is never touched: a text is replaced
 *   only if it is still the one the website started with;
 * - prices are never changed.
 */

type Column = keyof ExperienceRow;
type Values = Partial<Record<Column, unknown>>;

const JSON_COLUMNS: ReadonlySet<Column> = new Set<Column>(["overview", "highlights", "itinerary", "included", "not_included", "good_to_know"]);

/** Same text for the same value, whatever the order of the keys (MySQL sorts them). */
function canonical(value: unknown): string {
  return JSON.stringify(value ?? null, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );
}

const inDatabase = (column: Column, value: unknown) => (JSON_COLUMNS.has(column) && value !== null ? JSON.stringify(value) : value);

/** An excursion of data/experiences.ts as a row of the experiences table. */
function toRow(e: Experience, sortOrder: number): Values {
  const d = e.details;
  return {
    code: e.id,
    slug: e.slug,
    type: e.type,
    status: "published",
    title: e.title,
    location: e.location,
    destination_code: e.destinationId,
    summary: e.summary,
    badge: e.highlight ?? null,
    duration_min_minutes: e.duration.minMinutes,
    duration_max_minutes: e.duration.maxMinutes ?? null,
    pickup: e.pickup ?? null,
    schedule: d?.schedule ?? null,
    price_amount: e.pricing?.amount ?? null,
    price_currency: e.pricing?.currency ?? "MAD",
    price_basis: e.pricing?.basis ?? null,
    price_qualifier: e.pricing?.qualifier ?? "from",
    price_confirmed: e.pricing?.confirmed ?? false,
    overview: d?.overview ?? null,
    highlights: d?.highlights ?? null,
    itinerary: d?.itinerary ?? null,
    included: d?.included ?? null,
    not_included: d?.notIncluded ?? null,
    good_to_know: d ? (d.goodToKnow ?? []) : null,
    content_confirmed: d?.confirmed ?? false,
    sort_order: sortOrder,
  };
}

/** The excursions of the first version, as the database received them: only the columns that change now. */
const FIRST_VERSION: Record<string, Values> = {
  "paradise-valley": {
    duration_min_minutes: 300,
    duration_max_minutes: 420,
    schedule: null,
    sort_order: 10,
    itinerary: [
      { title: "Argan cooperative", description: "See how argan oil is made by hand, and taste amlou and argan products." },
      { title: "Natural pools", description: "Walk down to the turquoise rock pools between the palms. Time to swim or relax in the shade." },
      { title: "Lunch at the auberge", description: "Moroccan lunch at a restaurant-auberge in the valley." },
      { title: "Fresh juice", description: "A fresh juice before the drive back to the coast." },
    ],
  },
  "essaouira-day-trip": {
    duration_min_minutes: 540,
    schedule: null,
    sort_order: 20,
    itinerary: [
      { title: "Coast road to Essaouira", description: "Drive north along the Atlantic coast, with photo stops on the way." },
      { title: "Medina & souks", description: "Wander the whitewashed lanes, craft shops and spice stalls." },
      { title: "Skala ramparts", description: "Walk the old sea walls and their cannons above the ocean." },
      { title: "Fishing port", description: "See the blue boats and the day’s catch. Lunch wherever you like." },
    ],
  },
  "agadir-city-tour": {
    summary: "Crocoparc, the Souk El Had market and the Agadir Oufella kasbah with its view over the bay, with a private driver.",
    duration_min_minutes: 300,
    duration_max_minutes: 360,
    schedule: null,
    sort_order: 30,
    overview: [
      "Discover Agadir’s highlights in one relaxed day, with your own driver from your hotel door.",
      "Start among the crocodiles and gardens of Crocoparc, shop at the huge Souk El Had, then finish on the Agadir Oufella hill for the best view over the bay.",
    ],
    highlights: ["Visit Crocoparc", "Explore the Souk El Had market", "Stop at Delphine Place", "Panoramic view from the Agadir Oufella kasbah", "Lunch break wherever you want"],
    itinerary: [
      { title: "Crocoparc", description: "Botanical gardens and more than 300 Nile crocodiles." },
      { title: "Souk El Had", description: "Agadir’s great market: spices, argan, crafts, fruit and more." },
      { title: "Delphine Place" },
      { title: "Agadir Oufella", description: "The kasbah hill above the city, with a panoramic view over the bay and the port." },
    ],
    included: ["Hotel pickup and drop-off", "Private air-conditioned vehicle", "Driver for the day"],
    not_included: ["Entrance fees (Crocoparc)", "Lunch and drinks", "Tips"],
    good_to_know: ["The lunch break is flexible: tell your driver where you would like to eat."],
  },
  "timlaline-sunset": { sort_order: 40 },
};

/** The texts that tell one day: replaced together or not at all, so a page never mixes two programmes. */
const TOGETHER: readonly Column[] = ["summary", "duration_min_minutes", "duration_max_minutes", "schedule", "overview", "highlights", "itinerary", "included", "not_included", "good_to_know"];

/** 27 December 2026: eleven more excursions, times of the day and durations for the first ones. */
async function moreExcursions(conn: PoolConnection): Promise<void> {
  const rows = await query<ExperienceRow>("SELECT * FROM experiences FOR UPDATE", [], conn);
  const byCode = new Map(rows.map((r) => [r.code, r]));
  const slugs = new Set(rows.map((r) => r.slug));

  for (const [i, e] of excursions.entries()) {
    const next = toRow(e, (i + 1) * 10);
    const row = byCode.get(e.id);

    if (!row) {
      if (slugs.has(e.slug)) continue; // The business already has a page at this address.
      const columns = Object.keys(next) as Column[];
      await execute(
        `INSERT INTO experiences (${columns.join(", ")}, published_at) VALUES (${columns.map(() => "?").join(", ")}, NOW())`,
        columns.map((c) => inDatabase(c, next[c])),
        conn,
      );
      continue;
    }

    const first = FIRST_VERSION[e.id];
    if (!first) continue;
    const untouched = (c: Column) => canonical(JSON_COLUMNS.has(c) ? jsonColumn(row[c]) : row[c]) === canonical(first[c]);
    const programme = TOGETHER.filter((c) => c in first);
    const changes = programme.every(untouched) ? programme : [];
    if (untouched("sort_order")) changes.push("sort_order");
    if (!changes.length) continue;
    await execute(`UPDATE experiences SET ${changes.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`, [...changes.map((c) => inDatabase(c, next[c])), row.id], conn);
  }
}

const UPDATES: readonly { id: string; run: (conn: PoolConnection) => Promise<void> }[] = [{ id: "2026-12-27-more-excursions", run: moreExcursions }];

async function applyUpdates(): Promise<void> {
  await execute(
    `CREATE TABLE IF NOT EXISTS content_updates (
      id         VARCHAR(80) NOT NULL,
      applied_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  );
  for (const update of UPDATES) {
    await transaction(async (conn) => {
      // Two server processes can start together: the second one waits here, then finds the line and stops.
      const { affectedRows } = await execute("INSERT IGNORE INTO content_updates (id) VALUES (?)", [update.id], conn);
      if (!affectedRows) return;
      await update.run(conn);
      console.log(`[content] ${update.id}: applied.`);
    });
  }
}

/** Called once when the server starts. Never stops the website: a database that does not answer is tried again. */
export async function updateContent(attempt = 1): Promise<void> {
  if (!env.dbConfigured) return;
  try {
    await applyUpdates();
  } catch (err) {
    console.error(`[content] update not applied, attempt ${attempt} (${(err as Error).message}).`);
    if (attempt < 10) setTimeout(() => void updateContent(attempt + 1), 60_000).unref();
  }
}
