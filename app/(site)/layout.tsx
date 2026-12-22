import type { Viewport } from "next";
import type { ReactNode } from "react";
import { SiteDocument } from "@/components/site/SiteDocument";
import { siteMetadata } from "@/lib/seo/metadata";
import "../globals.css";

export const metadata = siteMetadata("en");

export const viewport: Viewport = { themeColor: "#ffffff" };

/** The website in English. The other languages are in app/[lang]. */
export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <SiteDocument>{children}</SiteDocument>;
}
