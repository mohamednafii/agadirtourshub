import { lang } from "next/root-params";
import { defaultLocale, isLocale, type Locale } from "@/config/i18n";
import { i18nFor, type ServerI18n } from "./dictionaries";

/** Language of the page being rendered: the [lang] of its address, or English when there is none. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  return isLocale(value) ? value : defaultLocale;
}

/** Texts and formats of the page being rendered (server components). */
export async function getI18n(): Promise<ServerI18n> {
  return i18nFor(await getLocale());
}
