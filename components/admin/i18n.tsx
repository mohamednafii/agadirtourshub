"use client";

import { useEffect, useSyncExternalStore } from "react";
import { en } from "@/i18n/admin/en";
import { fr, type AdminDictionary } from "@/i18n/admin/fr";
import { cn } from "@/lib/cn";
import { fill } from "@/lib/i18n";
import { ApiError } from "./api";

/**
 * Language of the admin: French, or English once chosen. The choice stays on
 * the device. It is only about the admin's own texts: trips, prices and
 * customers are shown as they are written in the database.
 */
export type AdminLang = "fr" | "en";

const STORAGE_KEY = "admin-lang";

function create(lang: AdminLang, intl: string, t: AdminDictionary) {
  const day = new Intl.DateTimeFormat(intl, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const moment = new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const plurals = new Intl.PluralRules(intl);

  return {
    lang,
    t,
    /** "2027-01-15" → "ven. 15 janv. 2027" (no timezone shift). */
    formatDate(iso: string | null | undefined): string {
      if (!iso) return "—";
      const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
      return day.format(new Date(y, m - 1, d));
    },
    formatDateTime: (iso: string | null | undefined) => (iso ? moment.format(new Date(iso)) : "—"),
    formatMoney: (amount: number | null | undefined, currency = "MAD") =>
      amount === null || amount === undefined ? "—" : `${amount.toLocaleString(intl, { maximumFractionDigits: 2 })} ${currency}`,
    count: (forms: { one: string; other: string }, n: number) => fill(plurals.select(n) === "one" ? forms.one : forms.other, { n }),
    /** The API answers in English; the admin reads the problem in its language. */
    errorText(error: unknown): string {
      if (typeof error === "string") return error;
      const e = t.errors;
      const { message, status, reason } = error instanceof ApiError ? error : { message: "", status: -1, reason: undefined };
      if (message === "Wrong email or password") return e.login;
      if (message === "The current password is wrong") return e.password;
      if (message === "Use a JPG, PNG or WebP photo") return e.photoType;
      if (message === "This file is not a valid image" || message === "Empty file") return e.photoInvalid;
      if (message.startsWith("Photo storage is unavailable")) return e.photoStorage;
      const photos = /^Maximum (\d+) photos$/.exec(message);
      if (photos) return fill(e.maxPhotos, { n: photos[1] });
      const size = /^Photo is larger than (\d+) MB$/.exec(message);
      if (size) return fill(e.photoSize, { n: size[1] });
      if (message.includes("must be greater than the minimum duration")) return e.duration;
      if (status === 0) return e.network;
      if (status === 401) return e.session;
      if (status === 404) return e.notFound;
      if (status === 409) return e.duplicate;
      if (status === 429) return e.attempts;
      if (status >= 500) return e.server;
      if (status === 422 && reason) return fill(e.field, { field: e.fields[reason] ?? reason.replace(/_/g, " ") });
      return e.generic;
    },
  };
}

export type AdminI18n = ReturnType<typeof create>;

const I18N: Record<AdminLang, AdminI18n> = { fr: create("fr", "fr-FR", fr), en: create("en", "en-GB", en) };

// --- The choice, shared by every component ------------------------------------

let current: AdminLang | null = null;
const listeners = new Set<() => void>();

function read(): AdminLang {
  if (current === null) {
    try {
      current = localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "fr";
    } catch {
      current = "fr";
    }
  }
  return current;
}

function choose(lang: AdminLang) {
  current = lang;
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Private browsing: the choice lasts until the page is closed.
  }
  listeners.forEach((f) => f());
}

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

export function useAdminI18n(): AdminI18n {
  return I18N[useSyncExternalStore(subscribe, read, () => "fr" as const)];
}

/** Keeps <html lang> right, for screen readers and the browser's own translation. */
export function AdminHtmlLang() {
  const { lang } = useAdminI18n();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  return null;
}

const LANGS = [
  { code: "fr", short: "FR", name: "Français" },
  { code: "en", short: "EN", name: "English" },
] as const;

export function LangSwitch({ dark, className }: { dark?: boolean; className?: string }) {
  const { lang, t } = useAdminI18n();
  return (
    <div role="group" aria-label={t.common.language} className={cn("inline-flex rounded-lg p-0.5", dark ? "bg-white/10" : "bg-sand-100", className)}>
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          title={l.name}
          aria-label={l.name}
          aria-pressed={lang === l.code}
          onClick={() => choose(l.code)}
          className={cn(
            "h-9 min-w-11 rounded-md px-2.5 text-[13px] font-semibold transition-colors",
            lang === l.code ? "bg-white text-ink shadow-xs" : dark ? "text-white/75 hover:text-white" : "text-ink-muted hover:text-ink",
          )}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}
