import type { en } from "./en";

/** The forms of a counted noun. Languages use the ones they need; Arabic has six. */
export type Plural = { other: string } & Partial<Record<Exclude<Intl.LDMLPluralRule, "other">, string>>;

/** Same keys as the English texts: a missing translation is a type error. */
type Translated<T> = T extends string ? string : T extends string[] ? string[] : T extends { other: string } ? Plural : { [K in keyof T]: Translated<T[K]> };

export type Dictionary = Translated<typeof en>;

/** What is sent to the browser. */
export type ClientDictionary = Omit<Dictionary, "server">;
