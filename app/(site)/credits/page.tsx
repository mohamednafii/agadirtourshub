import type { Metadata } from "next";
import Image from "next/image";
import { photos } from "@/data/photos";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return pageMetadata(locale, { path: "/credits", title: t.server.meta.credits, description: t.server.meta.creditsDescription });
}

const LICENSE_URL = {
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
  "Public domain": "https://creativecommons.org/publicdomain/mark/1.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;

export default async function CreditsPage() {
  const { t, locale } = await getI18n();
  return (
    <div className="gutter pb-20 pt-10 md:pt-16">
      <h1 className="type-title">{t.server.credits.title}</h1>
      <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-ink-muted">
        {t.server.credits.text}
      </p>
      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 lg:grid-cols-6">
        {Object.values(photos).map((p) => (
          <li key={p.src} className="text-sm leading-snug">
            <span className="relative mb-2 block aspect-[4/3] overflow-hidden bg-sand-200">
              <Image src={p.src} alt={translate(locale, p.alt)} fill sizes="(min-width: 1024px) 16vw, (min-width: 768px) 25vw, 50vw" className="object-cover" />
            </span>
            <a href={p.credit.source} target="_blank" rel="noopener noreferrer" className="font-medium underline-offset-4 hover:underline">
              {p.credit.author}
            </a>
            <br />
            <a href={LICENSE_URL[p.credit.license]} target="_blank" rel="noopener noreferrer license" className="text-ink-muted underline-offset-4 hover:underline">
              {p.credit.license}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
