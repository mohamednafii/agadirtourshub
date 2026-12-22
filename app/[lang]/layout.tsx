import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteDocument } from "@/components/site/SiteDocument";
import { prefixedLocales } from "@/config/i18n";
import { getLocale } from "@/lib/i18n/server";
import { siteMetadata } from "@/lib/seo/metadata";
import "../globals.css";

export const viewport: Viewport = { themeColor: "#ffffff" };

export function generateStaticParams() {
  return prefixedLocales.map((l) => ({ lang: l.code }));
}

export async function generateMetadata(): Promise<Metadata> {
  return siteMetadata(await getLocale());
}

/**
 * The website in French, Spanish and Arabic. The pages below are the English
 * ones (app/(site)): they read the language from the address.
 */
export default function LocalizedLayout({ children }: { children: ReactNode }) {
  return <SiteDocument>{children}</SiteDocument>;
}
