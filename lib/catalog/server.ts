import { cacheLife, cacheTag } from "next/cache";
import { staticCatalog, type Catalog } from "./index";

/** Base URL of the FastAPI backend, server-side only (e.g. http://localhost:8000). */
export function apiBaseUrl(): string | null {
  const url = process.env.API_URL?.trim();
  return url ? url.replace(/\/$/, "") : null;
}

/**
 * The published catalogue, cached and tagged "catalog". The admin API calls
 * /api/revalidate after every edit, which drops this cache; it also expires
 * on its own after a minute.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag("catalog");

  const base = apiBaseUrl();
  if (!base) {
    cacheLife("max");
    return staticCatalog;
  }

  try {
    const res = await fetch(`${base}/api/public/catalog`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as Catalog;
    if (!Array.isArray(data.excursions) || !Array.isArray(data.activities) || !Array.isArray(data.transfers)) {
      throw new Error("Unexpected catalogue format");
    }
    // The admin's /api/revalidate call refreshes this right away. Re-checking
    // every minute is a safety net in case that call is missed or loses a race
    // with a visit that was reading the catalogue at the same moment.
    cacheLife("minutes");
    return data;
  } catch (err) {
    console.error(`[catalog] API unreachable (${(err as Error).message}); showing the built-in content.`);
    // Retry soon instead of keeping the fallback for hours.
    cacheLife("minutes");
    return staticCatalog;
  }
}
