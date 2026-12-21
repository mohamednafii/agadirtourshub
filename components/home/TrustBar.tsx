import { Headset, MapPinned, PlaneLanding, ReceiptText } from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Reassurance points. Every claim comes from the client brief —
 * TODO(business): re-confirm before launch (see docs/LAUNCH-CHECKLIST.md).
 * "Secure online payment" is deliberately absent until payments exist.
 */
const items = [
  { icon: ReceiptText, title: "Transparent pricing", text: "Transfers priced per vehicle, shown before you book" },
  { icon: PlaneLanding, title: "Flight tracking", text: "Airport pickups follow your actual landing time" },
  { icon: MapPinned, title: "Local experts", text: "Drivers and guides based in Agadir" },
  { icon: Headset, title: `Support ${siteConfig.contact.supportHours}`, text: "Real people before, during and after your trip" },
];

export function TrustBar() {
  return (
    <section aria-label="Why travellers book with us" className="container-page pb-4 pt-8 md:pt-10">
      <ul className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-line">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3 lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-white text-ocean-700">
              <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold leading-5 text-ocean-900">{title}</span>
              <span className="mt-0.5 block text-[13px] leading-5 text-ink-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
