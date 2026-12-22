"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { currencies } from "@/config/currency";
import { getLocaleDefinition, localePath, locales, splitLocale, type LocaleDefinition } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { setCurrency, useCurrency } from "@/hooks/usePreferences";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { whatsappUrl } from "@/lib/whatsapp";
import { HeaderPopover } from "./HeaderPopover";

const optionCls = "flex min-h-11 w-full items-center justify-between gap-6 px-3 text-start text-[15px] text-ink hover:bg-sand-100";

/**
 * The same page in another language, with the same date and group. A plain
 * link: the whole document changes (language, reading direction, texts).
 */
function LanguageLink({ to, className, children }: { to: LocaleDefinition; className?: string; children: ReactNode }) {
  const { locale } = useI18n();
  const { path } = splitLocale(usePathname());
  return (
    <a
      href={localePath(to.code, path)}
      hrefLang={to.hrefLang}
      lang={to.hrefLang}
      aria-current={to.code === locale ? "true" : undefined}
      onClick={(e) => {
        e.currentTarget.search = window.location.search;
        e.currentTarget.hash = window.location.hash;
        track({ name: "select_content", params: { content_type: "language", content_id: to.code } });
      }}
      className={className}
    >
      {children}
    </a>
  );
}

function LanguageList() {
  const { locale, t } = useI18n();
  return (
    <ul aria-label={t.nav.language}>
      {locales.map((l) => (
        <li key={l.code}>
          <LanguageLink to={l} className={cn(optionCls, l.code === locale && "font-semibold")}>
            {l.nativeName}
            {l.code === locale && <Check className="size-4" aria-hidden />}
          </LanguageLink>
        </li>
      ))}
    </ul>
  );
}

function CurrencyList({ onDone }: { onDone?: () => void }) {
  const { t } = useI18n();
  const currency = useCurrency();
  return (
    <>
      <ul aria-label={t.nav.currency}>
        {currencies.map((c) => {
          const active = c.code === currency;
          return (
            <li key={c.code}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCurrency(c.code);
                  onDone?.();
                }}
                className={cn(optionCls, active && "font-semibold")}
              >
                <span>
                  <span className="inline-block w-12">{c.code}</span>
                  <span className="font-normal text-ink-muted">{t.currencies[c.code]}</span>
                </span>
                {active && <Check className="size-4" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="px-3 pb-1 pt-3 text-[13px] leading-5 text-ink-muted">{t.nav.currencyNote}</p>
    </>
  );
}

/** Language, then currency. */
export function PreferencesPanel({ onDone }: { onDone?: () => void }) {
  return (
    <>
      <div className="mb-2 border-b border-line pb-2">
        <LanguageList />
      </div>
      <CurrencyList onDone={onDone} />
    </>
  );
}

/** Desktop header: "FR · MAD". */
export function PreferencesMenu() {
  const { t, fill, locale } = useI18n();
  const currency = useCurrency();
  const { nativeName } = getLocaleDefinition(locale);
  return (
    <HeaderPopover
      align="end"
      triggerLabel={fill(t.nav.preferences, { language: nativeName, currency })}
      trigger={`${locale.toUpperCase()} · ${currency}`}
      panelClassName="w-[300px] p-2"
    >
      {(close) => <PreferencesPanel onDone={close} />}
    </HeaderPopover>
  );
}

/** Phone header: the language is one tap away, next to the menu. */
export function LanguageMenu() {
  const { t, locale } = useI18n();
  return (
    <HeaderPopover
      align="end"
      triggerLabel={`${t.nav.language}: ${getLocaleDefinition(locale).nativeName}`}
      trigger={locale.toUpperCase()}
      triggerClassName="min-w-11 justify-center px-2"
      panelClassName="w-[200px] p-2"
    >
      {() => <LanguageList />}
    </HeaderPopover>
  );
}

export function CurrencyMenu({ side }: { side?: "bottom" | "top" }) {
  const { t } = useI18n();
  const currency = useCurrency();
  return (
    <HeaderPopover align="end" side={side} triggerLabel={`${t.nav.currency}: ${currency}`} trigger={currency} panelClassName="w-[300px] p-2">
      {(close) => <CurrencyList onDone={close} />}
    </HeaderPopover>
  );
}

/** Footer: every language by name, always visible. */
export function LanguageLinks({ className }: { className?: string }) {
  const { locale, t } = useI18n();
  return (
    <ul aria-label={t.nav.language} className="flex flex-wrap gap-x-5">
      {locales.map((l) => (
        <li key={l.code}>
          <LanguageLink to={l} className={cn("inline-flex min-h-11 items-center", className, l.code === locale && "text-ink underline")}>
            {l.nativeName}
          </LanguageLink>
        </li>
      ))}
    </ul>
  );
}

/** Contact channels as plain links; only the configured ones are shown. */
export function ContactLinks({ context, className, onNavigate }: { context: string; className?: string; onNavigate?: () => void }) {
  const { t, href } = useI18n();
  const wa = whatsappUrl();
  const { email, phone } = siteConfig.contact;
  const cls = "underline-offset-[6px] hover:underline";
  return (
    <ul className={className}>
      {wa && (
        <li>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              track({ name: "contact_support", params: { channel: "whatsapp", context } });
              onNavigate?.();
            }}
            className={cls}
          >
            WhatsApp
          </a>
        </li>
      )}
      {phone && (
        <li>
          <a href={`tel:${phone.replace(/\s/g, "")}`} onClick={onNavigate} className={cls} dir="ltr">
            {phone}
          </a>
        </li>
      )}
      {email && (
        <li>
          <a href={`mailto:${email}`} onClick={onNavigate} className={cls}>
            {email}
          </a>
        </li>
      )}
      <li>
        <Link href={href("/contact")} onClick={onNavigate} className={cls}>
          {t.nav.contact}
        </Link>
      </li>
    </ul>
  );
}
