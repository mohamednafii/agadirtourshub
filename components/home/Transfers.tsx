import { TransferBoard, type TransferRoute } from "./TransferBoard";
import { transferPhoto } from "@/data/photos";
import { getCatalog } from "@/lib/catalog/server";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";

export async function Transfers() {
  const { locale } = await getI18n();
  const { transfers } = await getCatalog(locale);
  if (!transfers.length) return null;
  const routes: TransferRoute[] = transfers.map((t) => {
    const image = transferPhoto(t.toLocationId);
    return { transfer: t, image: { ...image, alt: translate(locale, image.alt) } };
  });
  return (
    <section id="transfers" aria-labelledby="transfers-title" className="scroll-mt-16 pt-20 md:scroll-mt-20 md:pt-32">
      <TransferBoard routes={routes} />
    </section>
  );
}
