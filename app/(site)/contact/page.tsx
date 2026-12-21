import { Mail, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { languageAlternates } from "@/config/i18n";
import { siteConfig } from "@/config/site";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions about a transfer, an excursion or an activity in Agadir? Send us a message — we reply quickly.",
  alternates: { canonical: "/contact", languages: languageAlternates("/contact", siteConfig.url) },
};

export default function ContactPage() {
  const { phone, email } = siteConfig.contact;
  const wa = whatsappUrl("Hello AgadirToursHub, ");
  return (
    <div className="container-page py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-sun-700">Contact</p>
          <h1 className="mt-2 text-h2 font-bold md:text-[clamp(2rem,1.4rem+1.6vw,2.75rem)]">How can we help?</h1>
          <p className="mt-4 max-w-[46ch] text-[17px] leading-7 text-ink-muted">
            Ask us anything about airport transfers, day trips or activities in and around Agadir. We usually reply within a
            few hours.
          </p>
          <ul className="mt-8 space-y-3">
            {wa && (
              <li>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 font-semibold text-ocean-900 hover:underline">
                  <MessageCircle className="size-5 text-whatsapp" aria-hidden /> WhatsApp
                </a>
              </li>
            )}
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-3 font-semibold text-ocean-900 hover:underline">
                  <Phone className="size-5 text-ocean-700" aria-hidden /> {phone}
                </a>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`} className="inline-flex items-center gap-3 font-semibold text-ocean-900 hover:underline">
                  <Mail className="size-5 text-ocean-700" aria-hidden /> {email}
                </a>
              </li>
            )}
          </ul>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
