import { hasWhatsApp, siteConfig } from "@/config/site";

/**
 * WhatsApp is an optional support channel. Returns null when no number is
 * configured so callers can hide the entry point instead of linking nowhere.
 */
/** True when at least one direct contact channel is configured. */
export function hasContactChannel(): boolean {
  return hasWhatsApp || Boolean(siteConfig.contact.phone || siteConfig.contact.email);
}

export function whatsappUrl(message?: string): string | null {
  if (!hasWhatsApp) return null;
  const base = `https://wa.me/${siteConfig.contact.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
