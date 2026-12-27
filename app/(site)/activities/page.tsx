import type { Metadata } from "next";
import { TripGrid } from "@/components/cards/TripGrid";
import { HubPage } from "@/components/hub/HubPage";
import { getCatalog } from "@/lib/catalog/server";
import { getLocale } from "@/lib/i18n/server";
import { hubMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return hubMetadata(await getLocale(), "activities");
}

export default async function ActivitiesPage() {
  const { activities } = await getCatalog(await getLocale());
  return (
    <HubPage hub="activities">
      <TripGrid trips={activities} listName="Activities" />
    </HubPage>
  );
}
