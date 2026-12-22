import { defaultLocale, type Locale } from "@/config/i18n";
import { translationOrder, translations } from "@/data/translations";

/** Spaces and apostrophes typed differently in the admin are the same text. */
const key = (text: string) => text.trim().replace(/\s+/g, " ").replace(/'/g, "’");

const byKey = new Map(Object.entries(translations).map(([english, row]) => [key(english), row]));

/** Emojis and spaces at the end of a text. */
const DECORATION = /[\s\p{Extended_Pictographic}\p{Emoji_Modifier}\u200d\ufe0f]+$/u;

export function hasTranslation(text: string): boolean {
  return byKey.has(key(text)) || byKey.has(key(text.replace(DECORATION, "")));
}

/**
 * Translates a catalogue text. A text without a translation (written in the
 * admin since) comes back unchanged; "Dunes at sunset ✨" keeps its sparkle.
 */
export function translate(locale: Locale, text: string): string {
  if (locale === defaultLocale) return text;
  const column = translationOrder.indexOf(locale);
  const exact = byKey.get(key(text));
  if (exact) return exact[column];
  const decoration = text.match(DECORATION)?.[0];
  const plain = decoration && byKey.get(key(text.slice(0, -decoration.length)));
  return plain ? plain[column] + decoration : text;
}
