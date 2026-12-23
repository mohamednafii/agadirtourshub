import type { Metadata } from "next";
import { TripStage } from "@/components/cards/TripStage";
import { HubPage } from "@/components/hub/HubPage";
import { getCatalog } from "@/lib/catalog/server";
import { getLocale } from "@/lib/i18n/server";
import { hubMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return hubMetadata(await getLocale(), "excursions");
}

export default async function ExcursionsPage() {
  const { excursions } = await getCatalog(await getLocale());
  return (
    <HubPage hub="excursions">
      <TripStage trips={excursions} listName="Day trips" />
    </HubPage>
  );
}
