import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { prefixedLocales } from "@/config/i18n";

/** "/something" also lands here: only the languages of the website have pages. */
export default async function PagesLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!prefixedLocales.some((l) => l.code === lang)) notFound();
  return children;
}
