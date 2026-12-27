import type { Metadata } from "next";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return pageMetadata(locale, { path: "/cancellation-policy", title: t.nav.cancellation, description: t.server.cancellation.description });
}

export default async function CancellationPage() {
  const { t, href } = await getI18n();
  const { intro, rules, contact } = t.server.cancellation;
  return (
    <div className="gutter pb-20 pt-10 md:pb-32 md:pt-16">
      <h1 className="type-title">{t.nav.cancellation}</h1>
      <p className="mt-6 max-w-[34em] text-xl leading-relaxed text-ink-muted">{intro}</p>
      <dl className="mt-12 border-t border-line md:mt-16">
        {Object.entries(rules).map(([id, r]) => (
          <div key={id} className="grid gap-3 border-b border-line py-8 md:grid-cols-[1fr_1.4fr] md:gap-16 md:py-10">
            <dt className="type-heading">{r.title}</dt>
            <dd className="max-w-[60ch] text-[17px] leading-relaxed text-ink-muted">{r.text}</dd>
          </div>
        ))}
      </dl>
      <Link href={href("/contact")} className="mt-10 inline-block text-[17px] font-medium underline decoration-1 underline-offset-[6px] hover:decoration-2">
        {contact}
      </Link>
    </div>
  );
}
