/**
 * Languages of the public website.
 *
 * English keeps the addresses without a prefix (/contact); the others live
 * under theirs (/fr/contact, /es/contact, /ar/contact). Every page exists in
 * every language, so switching never leaves the page you are on.
 *
 * To add a language: register it here, add its dictionary in /i18n and a
 * column in data/translations.ts.
 */

export type Locale = "en" | "fr" | "es" | "ar";

export interface LocaleDefinition {
  code: Locale;
  /** Name in its own language. */
  nativeName: string;
  dir: "ltr" | "rtl";
  /** BCP-47 tag used for <html lang> and hreflang. */
  hrefLang: string;
  /** Tag used to write dates and numbers. Arabic keeps the digits used in Morocco (1, 2, 3). */
  intl: string;
  /** Open Graph locale. */
  og: string;
  /** Address prefix ("" for the default language). */
  pathPrefix: "" | `/${Locale}`;
}

export const defaultLocale = "en" satisfies Locale;

export const locales: LocaleDefinition[] = [
  { code: "en", nativeName: "English", dir: "ltr", hrefLang: "en", intl: "en-GB", og: "en_GB", pathPrefix: "" },
  { code: "fr", nativeName: "Français", dir: "ltr", hrefLang: "fr", intl: "fr-FR", og: "fr_FR", pathPrefix: "/fr" },
  { code: "es", nativeName: "Español", dir: "ltr", hrefLang: "es", intl: "es-ES", og: "es_ES", pathPrefix: "/es" },
  { code: "ar", nativeName: "العربية", dir: "rtl", hrefLang: "ar", intl: "ar-u-nu-latn", og: "ar_AR", pathPrefix: "/ar" },
];

/** The languages that have a prefix: the values of app/[lang]. */
export const prefixedLocales = locales.filter((l) => l.pathPrefix);

export function getLocaleDefinition(code: Locale): LocaleDefinition {
  return locales.find((l) => l.code === code)!;
}

export function isLocale(value: unknown): value is Locale {
  return locales.some((l) => l.code === value);
}

/** "/contact" → "/fr/contact", "/#faq" → "/fr#faq". English paths stay as they are. */
export function localePath(locale: Locale, path: string): string {
  const { pathPrefix } = getLocaleDefinition(locale);
  return pathPrefix ? pathPrefix + path.replace(/^\/(?=$|[#?])/, "") : path;
}

/** The reverse: "/fr/contact" → { locale: "fr", path: "/contact" }. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const hit = prefixedLocales.find((l) => pathname === l.pathPrefix || pathname.startsWith(`${l.pathPrefix}/`));
  if (!hit) return { locale: defaultLocale, path: pathname };
  return { locale: hit.code, path: pathname.slice(hit.pathPrefix.length) || "/" };
}

/** hreflang alternates of a page. `path` is the address without prefix. */
export function languageAlternates(path: string, origin: string): Record<string, string> {
  const alternates: Record<string, string> = {};
  for (const l of locales) alternates[l.hrefLang] = origin + localePath(l.code, path);
  alternates["x-default"] = origin + path;
  return alternates;
}
