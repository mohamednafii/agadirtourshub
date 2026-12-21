import { TransferCard } from "@/components/cards/TransferCard";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getCatalog } from "@/lib/catalog/server";

export async function PopularTransfers() {
  const { transfers: popularTransfers } = await getCatalog();
  return (
    <section id="transfers" aria-labelledby="transfers-title" className="scroll-mt-20 border-y border-line bg-white py-14 md:py-20">
      <div className="container-page">
        <SectionHeader
          id="transfers-title"
          title="Popular airport transfers"
          description="Private transfers with a local driver, priced per vehicle — not per person."
          action={
            <SearchTrigger
              prefill={{ tab: "transfers" }}
              className="inline-flex h-11 items-center rounded-md border border-line-strong px-4 text-[15px] font-semibold text-ocean-900 transition-colors hover:border-ocean-600 hover:bg-ocean-50"
            >
              Search any route
            </SearchTrigger>
          }
        />
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {popularTransfers.map((t) => (
            <li key={t.id}>
              <TransferCard transfer={t} />
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[13px] text-ink-muted">
          Indicative one-way prices per vehicle. Your final price is confirmed before you book.
        </p>
      </div>
    </section>
  );
}
