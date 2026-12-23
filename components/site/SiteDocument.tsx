import type { ReactNode } from "react";
import { BookingSearchProvider } from "@/components/booking/BookingSearchProvider";
import { CatalogProvider } from "@/components/catalog/CatalogProvider";
import { I18nProvider } from "@/components/i18n/I18nProvider";
import { Analytics } from "@/components/layout/Analytics";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { defaultLocale, getLocaleDefinition } from "@/config/i18n";
import { clientCatalog } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog/server";
import { clientDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n/server";
import { siteFonts } from "./fonts";
import { Opening } from "./Opening";

/**
 * A page of the public website, in the language of its address: header, footer,
 * texts, search state and the catalogue from the admin database.
 *
 * Shared by the two root layouts: app/(site) (English) and app/[lang].
 */
export async function SiteDocument({ children }: { children: ReactNode }) {
  // Read before the language. Next.js keeps one prepared page for all the languages
  // of app/[lang], with a copy of the catalogue inside: unless that page has read
  // the catalogue itself, an admin edit does not drop it, and the next visitor of
  // each translated page gets the prices and trips of the last build.
  await getCatalog(defaultLocale);
  const locale = await getLocale();
  const { hrefLang, dir } = getLocaleDefinition(locale);
  const catalog = await getCatalog(locale);
  return (
    // data-scroll-behavior: page changes jump to the top; only in-page links glide.
    <html lang={hrefLang} dir={dir} data-scroll-behavior="smooth">
      <body className="min-h-dvh">
        <div className="site min-h-dvh" style={siteFonts}>
          <Opening />
          <I18nProvider locale={locale} t={clientDictionary(locale)}>
            <CatalogProvider catalog={clientCatalog(catalog)}>
              <BookingSearchProvider>
                <Header />
                <main id="main">{children}</main>
                <Footer />
              </BookingSearchProvider>
              <Analytics />
            </CatalogProvider>
          </I18nProvider>
        </div>
      </body>
    </html>
  );
}
