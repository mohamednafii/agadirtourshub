import { Plus } from "lucide-react";
import { SupportLinks } from "@/components/layout/HeaderUtilities";
import { hasContactChannel } from "@/lib/whatsapp";
import { faqItems } from "@/data/faq";

/** Accessible accordion built on native <details> — works without JavaScript. */
export function FAQ() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 py-14 md:py-24">
      <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <h2 id="faq-title" className="text-h2 font-bold">
            Questions, answered
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-muted md:text-[17px]">
            Everything you need to know about booking transfers, excursions and activities with us.
          </p>
          {hasContactChannel() && (
            <div className="mt-8 rounded-lg border border-line bg-white p-2">
              <p className="px-3 pb-1 pt-3 font-display text-[15px] font-semibold text-ocean-900">Still have a question?</p>
              <SupportLinks context="faq" includeFaq={false} />
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          <div className="divide-y divide-line border-y border-line">
            {faqItems.map((item) => (
              <details key={item.id} name="faq" className="group">
                <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-4 text-left focus-ring-inset">
                  <h3 className="font-display text-base font-semibold text-ocean-900 md:text-[17px]">{item.question}</h3>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line-strong text-ocean-800 transition-[transform,background-color] duration-200 group-open:rotate-45 group-open:bg-ocean-700 group-open:text-white group-open:border-ocean-700">
                    <Plus className="size-4" aria-hidden />
                  </span>
                </summary>
                <p className="max-w-[68ch] pb-6 pr-12 text-[15px] leading-relaxed text-ink-muted">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
