"use client";

import { useSyncExternalStore } from "react";
import { currencies } from "@/config/currency";
import { siteConfig } from "@/config/site";
import type { CurrencyCode } from "@/types/catalog";

/**
 * Visitor display preferences (currency). Stored in localStorage; the
 * server snapshot always uses the default so prerendered HTML is stable.
 */

const KEY = "ath:currency";
const listeners = new Set<() => void>();

function read(): CurrencyCode {
  try {
    const v = window.localStorage.getItem(KEY) as CurrencyCode | null;
    if (v && currencies.some((c) => c.code === v)) return v;
  } catch {
    /* storage unavailable */
  }
  return siteConfig.defaultCurrency;
}

let current: CurrencyCode | null = null;

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      current = read();
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setCurrency(code: CurrencyCode) {
  current = code;
  try {
    window.localStorage.setItem(KEY, code);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function useCurrency(): CurrencyCode {
  return useSyncExternalStore(
    subscribe,
    () => (current ??= read()),
    () => siteConfig.defaultCurrency,
  );
}
