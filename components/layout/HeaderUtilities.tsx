"use client";

import Link from "next/link";
import { Check, Globe, LifeBuoy, Mail, MessageCircle, Phone, UserRound } from "lucide-react";
import { currencies } from "@/config/currency";
import { locales } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { setCurrency, useCurrency } from "@/hooks/usePreferences";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { whatsappUrl } from "@/lib/whatsapp";
import { HeaderPopover } from "./HeaderPopover";

/* ------------------------------------------------------------------ */
/* Language & currency                                                  */
/* ------------------------------------------------------------------ */

export function PreferencesPanel({ onDone }: { onDone?: () => void }) {
  const currency = useCurrency();
  return (
    <div className="grid gap-5 p-4 sm:grid-cols-2 sm:gap-6 sm:p-5">
      <fieldset>
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Language</legend>
        <ul className="space-y-0.5">
          {locales.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                disabled={!l.published}
                aria-current={l.code === siteConfig.defaultLocale ? "true" : undefined}
                lang={l.hrefLang}
                dir={l.dir}
                className={cn(
                  "flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-[15px]",
                  l.published ? "font-semibold text-ink hover:bg-sand-100" : "cursor-not-allowed text-ink-muted",
                )}
              >
                <span>{l.nativeName}</span>
                {l.published ? (
                  <Check className="size-4 text-ocean-700" aria-hidden />
                ) : (
                  <span dir="ltr" lang="en" className="text-xs font-medium text-ink-muted">
                    Coming soon
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Currency</legend>
        <ul className="space-y-0.5">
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
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-3 text-left text-[15px] hover:bg-sand-100",
                    active ? "font-semibold text-ink" : "text-ink",
                  )}
                >
                  <span>
                    <span className="inline-block w-10 font-semibold">{c.code}</span>
                    <span className="text-[13px] text-ink-muted">{c.name}</span>
                  </span>
                  {active && <Check className="size-4 text-ocean-700" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 px-1 text-xs leading-5 text-ink-muted">Prices are charged in MAD. Other currencies are shown as an estimate.</p>
      </fieldset>
    </div>
  );
}

export function PreferencesMenu({
  side = "bottom",
  align = "end",
  tone = "default",
}: {
  side?: "bottom" | "top";
  align?: "start" | "end";
  tone?: "default" | "inverse";
}) {
  const currency = useCurrency();
  const inverse = tone === "inverse";
  return (
    <HeaderPopover
      align={align}
      side={side}
      chevron={false}
      triggerLabel={`Language and currency: English, ${currency}`}
      tone={tone}
      trigger={
        <>
          <Globe className={cn("size-[18px]", inverse ? "text-white/70" : "text-ink-muted group-data-over/hdr:text-white/85")} aria-hidden />
          <span className="text-sm font-semibold">{inverse ? "English" : "EN"}</span>
          <span className={cn("h-4 w-px", inverse ? "bg-white/30" : "bg-line-strong group-data-over/hdr:bg-white/35")} aria-hidden />
          <span className="text-sm font-semibold">{currency}</span>
        </>
      }
      panelClassName="w-[min(480px,calc(100vw-2rem))]"
    >
      {(close) => <PreferencesPanel onDone={close} />}
    </HeaderPopover>
  );
}

/* ------------------------------------------------------------------ */
/* Help & support                                                       */
/* ------------------------------------------------------------------ */

export function SupportLinks({
  onNavigate,
  context,
  includeFaq = true,
}: {
  onNavigate?: () => void;
  context: string;
  includeFaq?: boolean;
}) {
  const wa = whatsappUrl();
  const { email, phone, supportHours } = siteConfig.contact;
  const item = "flex min-h-12 items-center gap-3 rounded-md px-3 py-2 text-[15px] text-ink hover:bg-sand-100";
  return (
    <ul className="space-y-0.5">
      {includeFaq && (
        <li>
          <Link href="/#faq" onClick={onNavigate} className={item}>
            <LifeBuoy className="size-5 text-ocean-700" aria-hidden />
            <span>
              <span className="block font-medium">Help centre & FAQ</span>
              <span className="block text-[13px] text-ink-muted">Booking, payments, luggage and more</span>
            </span>
          </Link>
        </li>
      )}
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
            className={item}
          >
            <MessageCircle className="size-5 text-[#128C4B]" aria-hidden />
            <span>
              <span className="block font-medium">Chat on WhatsApp</span>
              <span className="block text-[13px] text-ink-muted">Support {supportHours}</span>
            </span>
          </a>
        </li>
      )}
      {phone && (
        <li>
          <a href={`tel:${phone.replace(/\s/g, "")}`} className={item} onClick={onNavigate}>
            <Phone className="size-5 text-ocean-700" aria-hidden />
            <span className="font-medium">{phone}</span>
          </a>
        </li>
      )}
      {email && (
        <li>
          <a href={`mailto:${email}`} className={item} onClick={onNavigate}>
            <Mail className="size-5 text-ocean-700" aria-hidden />
            <span className="font-medium">{email}</span>
          </a>
        </li>
      )}
    </ul>
  );
}

export function HelpMenu() {
  return (
    <HeaderPopover
      align="end"
      chevron={false}
      triggerLabel="Help and support"
      trigger={
        <>
          <LifeBuoy className="size-[18px] text-ink-muted group-data-over/hdr:text-white/85" aria-hidden />
          <span className="hidden text-sm font-semibold 2xl:inline">Help</span>
        </>
      }
      panelClassName="w-[320px] p-2"
    >
      {(close) => <SupportLinks onNavigate={close} context="header_help" />}
    </HeaderPopover>
  );
}

/* ------------------------------------------------------------------ */
/* My bookings (entry point for the future account area)                */
/* ------------------------------------------------------------------ */

export function MyBookingsPanel() {
  return (
    <div className="p-5">
      <p className="font-display text-base font-semibold text-ocean-900">Manage your bookings</p>
      <p className="mt-1.5 text-sm leading-6 text-ink-muted">
        Online booking management is coming soon. You’ll be able to view, change and cancel your trips here.
      </p>
      <p className="mt-4 text-sm font-semibold text-ink">Need help with a booking now?</p>
      <div className="-mx-2 mt-1">
        <SupportLinks context="my_bookings" />
      </div>
    </div>
  );
}

export function MyBookingsMenu() {
  // TODO(backend): when siteConfig.features.myBookings is enabled, link to the account area instead.
  return (
    <HeaderPopover
      align="end"
      chevron={false}
      triggerLabel="My bookings"
      trigger={
        <>
          <UserRound className="size-[18px]" aria-hidden />
          <span className="text-sm font-semibold">My bookings</span>
        </>
      }
      triggerClassName="border border-line-strong px-3.5 hover:border-ocean-600 hover:bg-ocean-50 group-data-over/hdr:border-white/45 group-data-over/hdr:hover:border-white group-data-over/hdr:hover:bg-white/10"
      panelClassName="w-[340px]"
    >
      {() => <MyBookingsPanel />}
    </HeaderPopover>
  );
}
