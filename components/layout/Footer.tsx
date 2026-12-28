import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getI18n } from "@/lib/i18n/server";
import { liveHref } from "@/lib/routes";
import { ContactLinks, CurrencyMenu, LanguageLinks } from "./HeaderUtilities";
import { Logo } from "./Logo";

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

const SOCIAL_LABELS = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube" } as const;

const legal = [
  { path: "/cancellation-policy", label: "cancellation" },
  { path: "/privacy", label: "privacy" },
  { path: "/terms", label: "terms" },
  { path: "/credits", label: "credits" },
] as const;

export async function Footer() {
  const { t, href } = await getI18n();
  const { social, name, contact, madeBy } = siteConfig;
  const socials = (Object.keys(SOCIAL_LABELS) as (keyof typeof SOCIAL_LABELS)[]).filter((k) => social[k]);
  const link = "underline-offset-[6px] hover:underline";

  return (
    <footer className="gutter bg-white pb-8 pt-14 max-md:pb-24 md:pt-20">
      <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <Logo className="w-[260px] md:w-[340px]" />
        <div className="flex flex-wrap gap-x-7 gap-y-3 text-base font-medium">
          <Link href={href("/excursions")} className={link}>{t.nav.excursions}</Link>
          <Link href={href("/activities")} className={link}>{t.nav.activities}</Link>
          <Link href={href("/transfers")} className={link}>{t.nav.transfers}</Link>
          <ContactLinks context="footer" className="contents" />
          {socials.map((k) => (
            <a key={k} href={social[k]} target="_blank" rel="noopener noreferrer" className={link}>
              {SOCIAL_LABELS[k]}
            </a>
          ))}
        </div>
      </div>
      <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
        <p>
          © <CopyrightYear /> {name}, {contact.city}
        </p>
        {legal.map((l) => {
          const live = liveHref(l.path);
          return live ? (
            <Link key={l.path} href={href(live)} className={link}>
              {t.nav[l.label]}
            </Link>
          ) : null;
        })}
        <p>
          {t.nav.websiteBy}{" "}
          <a href={madeBy.url} target="_blank" rel="noopener" className={`font-medium text-ink ${link}`}>
            <bdi>{madeBy.name}</bdi>
          </a>
        </p>
        <div className="flex items-center gap-x-5 max-md:w-full md:ms-auto">
          <LanguageLinks className={link} />
          <div className="-me-3.5 max-md:hidden">
            <CurrencyMenu side="top" />
          </div>
        </div>
      </div>
    </footer>
  );
}
