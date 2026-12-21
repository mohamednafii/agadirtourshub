import type { ReactNode } from "react";
import { BookingSearchProvider } from "@/components/booking/BookingSearchProvider";
import { CatalogProvider } from "@/components/catalog/CatalogProvider";
import { Analytics } from "@/components/layout/Analytics";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getCatalog } from "@/lib/catalog/server";

/** Public website: header, footer, search state and the catalogue from the admin database. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const catalog = await getCatalog();
  return (
    <CatalogProvider catalog={catalog}>
      <BookingSearchProvider>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </BookingSearchProvider>
      <Analytics />
    </CatalogProvider>
  );
}
