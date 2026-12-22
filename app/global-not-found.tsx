import type { Metadata } from "next";
import { siteFonts } from "@/components/site/fonts";
import { locales, localePath } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { i18nFor } from "@/lib/i18n/dictionaries";
import "./globals.css";

export const metadata: Metadata = { metadataBase: new URL(siteConfig.url), title: "404 | AgadirToursHub", robots: { index: false } };

/** An address that matches no page: the language is unknown, so the way back is offered in each. */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <main className="site gutter flex min-h-dvh flex-col justify-center py-16" style={siteFonts}>
          <h1 className="type-poster text-[clamp(6rem,22vw,20rem)]">404</h1>
          <ul className="mt-10 max-w-3xl border-t border-line">
            {locales.map((l) => (
              <li key={l.code} lang={l.hrefLang} dir={l.dir} className="border-b border-line">
                <a href={localePath(l.code, "/")} className="flex min-h-16 items-center text-xl font-medium underline-offset-[6px] hover:underline">
                  {i18nFor(l.code).t.server.notFound.button}
                </a>
              </li>
            ))}
          </ul>
        </main>
      </body>
    </html>
  );
}
