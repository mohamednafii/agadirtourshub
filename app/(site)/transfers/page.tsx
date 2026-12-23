import type { Metadata } from "next";
import { Fleet } from "@/components/home/Fleet";
import { Transfers } from "@/components/home/Transfers";
import { HubPage } from "@/components/hub/HubPage";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { hubMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return hubMetadata(await getLocale(), "transfers");
}

export default async function TransfersPage() {
  const { t } = await getI18n();
  return (
    <HubPage hub="transfers">
      <Transfers className="" title={t.search.transfers.toPlaceholder} />
      <Fleet />
    </HubPage>
  );
}
