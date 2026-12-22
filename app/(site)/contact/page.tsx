import type { Metadata } from "next";
import Image from "next/image";
import { ContactForm } from "@/components/contact/ContactForm";
import { siteConfig } from "@/config/site";
import { photos } from "@/data/photos";
import { getI18n } from "@/lib/i18n/server";
import { translate } from "@/lib/i18n/translate";
import { pageMetadata } from "@/lib/seo/metadata";
import { whatsappUrl } from "@/lib/whatsapp";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return pageMetadata(locale, { path: "/contact", title: t.server.meta.contact, description: t.server.meta.contactDescription });
}

export default async function ContactPage() {
  const { t, locale } = await getI18n();
  const { phone, email } = siteConfig.contact;
  const wa = whatsappUrl(t.server.contact.whatsapp);
  const channel = "underline decoration-1 underline-offset-[6px] hover:decoration-2";
  return (
    <>
      <div className="gutter grid gap-12 pb-20 pt-10 md:pt-16 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <h1 className="type-poster text-[clamp(4rem,9vw,9rem)]">{t.server.contact.title}</h1>
          <p className="mt-6 max-w-[36ch] text-xl leading-relaxed text-ink-muted">
            {t.server.contact.text}
          </p>
          <ul className="mt-8 space-y-3 text-xl font-medium">
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className={channel}>
                  WhatsApp
                </a>
              </li>
            )}
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/\s/g, "")}`} className={channel} dir="ltr">
                  {phone}
                </a>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`} className={channel}>
                  {email}
                </a>
              </li>
            )}
          </ul>
        </div>
        <ContactForm />
      </div>
      <div className="relative h-[60svh] min-h-[360px] overflow-hidden bg-ink lg:h-[80svh]">
        <Image src={photos.road.src} alt={translate(locale, photos.road.alt)} fill sizes="(min-width: 1024px) 115vw, 200vw" className="photo-drift object-cover" />
      </div>
    </>
  );
}
