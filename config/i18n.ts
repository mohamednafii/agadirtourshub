/**
 * Localisation architecture.
 *
 * English is the default and only published locale in this phase. French and
 * Arabic are registered so the language selector, `dir` handling (Arabic is
 * RTL) and hreflang generation are ready; flip `published` once translated
 * content and locale routes (/fr, /ar) exist.
 */

export interface LocaleDefinition {
  code: "en" | "fr" | "ar";
  /** Name in its own language. */
  nativeName: string;
  englishName: string;
  dir: "ltr" | "rtl";
  /** BCP-47 tag used for hreflang & Intl formatting. */
  hrefLang: string;
  /** URL prefix once published ("" for default locale). */
  pathPrefix: string;
  published: boolean;
}

export const locales: LocaleDefinition[] = [
  { code: "en", nativeName: "English", englishName: "English", dir: "ltr", hrefLang: "en", pathPrefix: "", published: true },
  { code: "fr", nativeName: "Français", englishName: "French", dir: "ltr", hrefLang: "fr", pathPrefix: "/fr", published: false },
  { code: "ar", nativeName: "العربية", englishName: "Arabic", dir: "rtl", hrefLang: "ar", pathPrefix: "/ar", published: false },
];

export const defaultLocale = locales[0];

export const publishedLocales = locales.filter((l) => l.published);

/** hreflang alternates for a path, only for published locales. */
export function languageAlternates(path: string, origin: string): Record<string, string> {
  const alternates: Record<string, string> = {};
  for (const l of publishedLocales) alternates[l.hrefLang] = `${origin}${l.pathPrefix}${path}`;
  alternates["x-default"] = `${origin}${path}`;
  return alternates;
}
