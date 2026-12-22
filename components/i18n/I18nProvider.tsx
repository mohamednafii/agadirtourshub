"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Locale } from "@/config/i18n";
import type { ClientDictionary } from "@/i18n/types";
import { createI18n, type I18n } from "@/lib/i18n";

const I18nContext = createContext<I18n | null>(null);

/** Gives client components the texts of the page's language. */
export function I18nProvider({ locale, t, children }: { locale: Locale; t: ClientDictionary; children: ReactNode }) {
  const value = useMemo(() => createI18n(locale, t), [locale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
