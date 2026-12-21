import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { FacebookIcon, InstagramIcon, TikTokIcon, YouTubeIcon } from "@/components/ui/SocialIcons";
import { siteConfig } from "@/config/site";
import { buildMainMenus } from "@/data/navigation";
import { getCatalog } from "@/lib/catalog/server";
import { liveHref } from "@/lib/routes";
import { whatsappUrl } from "@/lib/whatsapp";
import { PreferencesMenu } from "./HeaderUtilities";
import { Logo } from "./Logo";

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

const linkCls = "block text-left text-[15px] leading-6 text-ocean-100/75 transition-colors hover:text-white";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-sm font-semibold uppercase tracking-[0.1em] text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  );
}

export async function Footer() {
  const mainMenus = buildMainMenus(await getCatalog());
  const { contact, social } = siteConfig;
  const wa = whatsappUrl();
  const socials = [
    { href: social.instagram, label: "Instagram", icon: <InstagramIcon className="size-5" /> },
    { href: social.facebook, label: "Facebook", icon: <FacebookIcon className="size-5" /> },
    { href: social.tiktok, label: "TikTok", icon: <TikTokIcon className="size-5" /> },
    { href: social.youtube, label: "YouTube", icon: <YouTubeIcon className="size-5" /> },
  ].filter((s) => s.href);

  const legal = [
    { path: "/privacy", label: "Privacy policy" },
    { path: "/terms", label: "Terms & conditions" },
  ];

  return (
    <footer className="bg-ocean-950 text-white">
      <div className="container-page grid gap-12 py-14 md:py-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <Logo tone="inverse" className="w-[240px]" />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-ocean-100/75">
            Private transfers, excursions and activities in Agadir, Taghazout and across southern Morocco — booked with a
            local team.
          </p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-ocean-100/75">
            <li className="flex items-center gap-2.5">
              <MapPin className="size-[18px] shrink-0 text-sun-400" aria-hidden />
              {contact.streetAddress ? `${contact.streetAddress}, ` : ""}
              {contact.city}, {contact.country}
            </li>
            {contact.phone && (
              <li>
                <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-2.5 hover:text-white">
                  <Phone className="size-[18px] shrink-0 text-sun-400" aria-hidden />
                  {contact.phone}
                </a>
              </li>
            )}
            {contact.email && (
              <li>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-2.5 hover:text-white">
                  <Mail className="size-[18px] shrink-0 text-sun-400" aria-hidden />
                  {contact.email}
                </a>
              </li>
            )}
          </ul>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-whatsapp px-4 text-[15px] font-semibold text-ocean-950 transition-opacity hover:opacity-90"
            >
              <MessageCircle className="size-5" aria-hidden />
              Chat with support
            </a>
          )}
          {socials.length > 0 && (
            <ul className="mt-6 flex gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`AgadirToursHub on ${s.label}`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-white/20 text-white/85 hover:border-white hover:text-white"
                  >
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-4">
          {mainMenus.map((menu) => (
            <Column key={menu.id} title={menu.label}>
              {menu.items.slice(0, 5).map((item) => (
                <li key={item.id}>
                  {item.action.type === "prefill" ? (
                    <SearchTrigger prefill={item.action.prefill} className={linkCls}>
                      {item.label}
                    </SearchTrigger>
                  ) : item.action.type === "link" ? (
                    <Link href={item.action.href} className={linkCls}>
                      {item.label}
                    </Link>
                  ) : (
                    <a href={`/${item.action.href}`} className={linkCls}>
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </Column>
          ))}
          <Column title="Company">
            <li>
              <Link href="/#why" className={linkCls}>
                Why AgadirToursHub
              </Link>
            </li>
            <li>
              <Link href="/#fleet" className={linkCls}>
                Our fleet
              </Link>
            </li>
          </Column>
          <Column title="Help">
            <li>
              <Link href="/#faq" className={linkCls}>
                Help centre & FAQ
              </Link>
            </li>
            <li>
              <Link href="/contact" className={linkCls}>
                Contact us
              </Link>
            </li>
            <li>
              <SearchTrigger prefill={{ tab: "transfers" }} className={linkCls}>
                Get a transfer price
              </SearchTrigger>
            </li>
          </Column>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-5 py-6 text-[13px] text-ocean-100/65 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p>
              © <CopyrightYear /> {siteConfig.name}. All rights reserved.
            </p>
            {legal.map((l) => {
              const href = liveHref(l.path);
              return href ? (
                <Link key={l.path} href={href} className="hover:text-white">
                  {l.label}
                </Link>
              ) : (
                <span key={l.path} title="Coming soon">
                  {l.label}
                </span>
              );
            })}
          </div>
          <PreferencesMenu side="top" align="start" tone="inverse" />
        </div>
      </div>
    </footer>
  );
}
