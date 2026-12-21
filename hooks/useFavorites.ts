"use client";

import { useSyncExternalStore } from "react";

/**
 * Saved experiences, kept on the device until accounts exist (backend phase
 * will sync them to the traveller's profile).
 */

const KEY = "ath:favorites";
const EMPTY: readonly string[] = [];
const listeners = new Set<() => void>();
let cache: readonly string[] | null = null;

function read(): readonly string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function toggleFavorite(id: string): boolean {
  const list = cache ?? read();
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
  return next.includes(id);
}

export function useFavorites(): readonly string[] {
  return useSyncExternalStore(
    subscribe,
    () => (cache ??= read()),
    () => EMPTY,
  );
}
