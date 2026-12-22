import { Activities } from "@/components/home/Activities";
import { DayTrips } from "@/components/home/DayTrips";
import { FAQ } from "@/components/home/FAQ";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Fleet } from "@/components/home/Fleet";
import { Hero } from "@/components/home/Hero";
import { MobileSearchBar } from "@/components/home/MobileSearchBar";
import { Reviews } from "@/components/home/Reviews";
import { Transfers } from "@/components/home/Transfers";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n } from "@/lib/i18n/server";
import { homeStructuredData, jsonLd } from "@/lib/seo/structured-data";

export default async function HomePage() {
  const i18n = await getI18n();
  const { locations } = await getCatalog(i18n.locale);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(homeStructuredData(i18n, locations)) }} />
      <Hero />
      <DayTrips />
      <Activities />
      <Transfers />
      <Fleet />
      <Reviews />
      <FAQ />
      <FinalCTA />
      <MobileSearchBar />
    </>
  );
}
