"use client";

import { useSyncExternalStore } from "react";
import { toISODate } from "@/lib/date";
import type { ISODate } from "@/types/booking";

const noopSubscribe = () => () => {};

/**
 * Today's local date as YYYY-MM-DD, read only in the browser. Returns null
 * during prerendering so the static shell never bakes in a build-time date.
 */
export function useToday(): ISODate | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => toISODate(new Date()),
    () => null,
  );
}
