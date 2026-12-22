import type { Locale } from "@/config/i18n";
import { ar } from "@/i18n/ar";
import { en } from "@/i18n/en";
import { es } from "@/i18n/es";
import { fr } from "@/i18n/fr";
import type { ClientDictionary, Dictionary } from "@/i18n/types";
import { createI18n } from "./index";

/** Server only: the browser receives a single language, through I18nProvider. */
const dictionaries: Record<Locale, Dictionary> = { en, fr, es, ar };

const byLocale = { en: createI18n("en", dictionaries.en), fr: createI18n("fr", dictionaries.fr), es: createI18n("es", dictionaries.es), ar: createI18n("ar", dictionaries.ar) };

export type ServerI18n = (typeof byLocale)[Locale];

export function i18nFor(locale: Locale): ServerI18n {
  return byLocale[locale];
}

export function clientDictionary(locale: Locale): ClientDictionary {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { server, ...client } = dictionaries[locale];
  return client;
}
