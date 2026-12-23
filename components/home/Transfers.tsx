import { TransferBoard, type TransferRoute } from "./TransferBoard";
import { transferPhoto } from "@/data/photos";
import { getCatalog } from "@/lib/catalog/server";
import { cn } from "@/lib/cn";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";

/** The routes, on the homepage and on /transfers, which brings its own title. */
export async function Transfers({ className = "pt-20 md:pt-32", title }: { className?: string; title?: string }) {
  const { locale } = await getI18n();
  const { transfers } = await getCatalog(locale);
  if (!transfers.length) return null;
  const routes: TransferRoute[] = transfers.map((t) => {
    const image = transferPhoto(t.toLocationId);
    return { transfer: t, image: { ...image, alt: translate(locale, image.alt) } };
  });
  return (
    <section id="transfers" aria-labelledby="transfers-title" className={cn("scroll-mt-16 md:scroll-mt-20", className)}>
      <TransferBoard routes={routes} title={title} />
    </section>
  );
}
