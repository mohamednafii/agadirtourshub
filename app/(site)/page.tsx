import { Destinations } from "@/components/home/Destinations";
import { FAQ } from "@/components/home/FAQ";
import { FeaturedExcursions } from "@/components/home/FeaturedExcursions";
import { FinalCTA } from "@/components/home/FinalCTA";
import { Fleet } from "@/components/home/Fleet";
import { Hero } from "@/components/home/Hero";
import { MobileSearchBar } from "@/components/home/MobileSearchBar";
import { PopularActivities } from "@/components/home/PopularActivities";
import { PopularTransfers } from "@/components/home/PopularTransfers";
import { Reviews } from "@/components/home/Reviews";
import { ServiceCategories } from "@/components/home/ServiceCategories";
import { TrustBar } from "@/components/home/TrustBar";
import { WhyBook } from "@/components/home/WhyBook";
import { homeStructuredData, jsonLd } from "@/lib/seo/structured-data";

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(homeStructuredData()) }} />
      <Hero />
      <TrustBar />
      <ServiceCategories />
      <PopularTransfers />
      <FeaturedExcursions />
      <PopularActivities />
      <Destinations />
      <Fleet />
      <WhyBook />
      <Reviews />
      <FAQ />
      <FinalCTA />
      <MobileSearchBar />
    </>
  );
}
