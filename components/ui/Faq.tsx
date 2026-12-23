import { Plus } from "lucide-react";
import type { Question } from "@/lib/hubs";

/** Accordion built on native <details>: works without JavaScript. */
export function Faq({ title, items }: { title: string; items: Question[] }) {
  if (!items.length) return null;
  return (
    <section id="faq" aria-labelledby="faq-title" className="gutter grid scroll-mt-20 gap-8 py-20 md:py-32 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <h2 id="faq-title" className="type-title lg:sticky lg:top-28 lg:self-start">
        {title}
      </h2>
      <div className="border-t border-line">
        {items.map((item) => (
          <details key={item.id} name="faq" className="group border-b border-line">
            <summary className="flex min-h-[72px] cursor-pointer items-center justify-between gap-6 py-4 text-start focus-ring-inset">
              <h3 className="text-lg leading-snug md:text-xl">{item.question}</h3>
              <Plus className="size-6 shrink-0 transition-transform duration-300 group-open:rotate-45" strokeWidth={1.5} aria-hidden />
            </summary>
            <p className="max-w-[62ch] pb-7 pe-10 text-[17px] leading-relaxed text-ink-muted">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
