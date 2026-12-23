"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { useI18n } from "@/components/i18n/I18nProvider";
import { buildMainMenus, simpleLinks } from "@/data/navigation";
import { LanguageMenu, PreferencesPanel } from "./HeaderUtilities";

/** Full-screen menu on phones and tablets: every trip with its photo. */
export function MobileNav() {
  const ref = useRef<HTMLDialogElement>(null);
  // The menu body is only mounted while open, so it isn't hydrated on every page load.
  const [open, setOpen] = useState(false);
  const catalog = useCatalog();
  const { t, href } = useI18n();
  const menus = useMemo(() => buildMainMenus(catalog, t.nav), [catalog, t]);
  const close = () => ref.current?.close();

  return (
    <div className="flex items-center lg:hidden">
      <LanguageMenu />
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
        aria-label={t.nav.openMenu}
        aria-haspopup="dialog"
        className="-me-2.5 inline-flex size-11 items-center justify-center text-ink group-data-over/hdr:text-white"
      >
        <Menu className="size-7" strokeWidth={1.5} aria-hidden />
      </button>

      <dialog
        ref={ref}
        aria-label={t.nav.menu}
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 text-ink open:flex open:animate-fade-in open:flex-col"
      >
        <div className="gutter flex h-16 shrink-0 items-center justify-end">
          <button type="button" onClick={close} aria-label={t.nav.closeMenu} className="-me-2.5 inline-flex size-11 items-center justify-center">
            <X className="size-7" strokeWidth={1.5} aria-hidden />
          </button>
        </div>

        {open && (
          <nav aria-label={t.nav.mobile} className="gutter min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[calc(2rem+env(safe-area-inset-bottom))]">
            {menus.map((menu) => (
              <section key={menu.id} className="mb-10">
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <h2 className="type-heading">{menu.label}</h2>
                  <Link href={href(menu.all.href)} onClick={close} className="inline-flex min-h-11 items-center text-[15px] font-medium underline decoration-1 underline-offset-[6px]">
                    {menu.all.label}
                  </Link>
                </div>
                <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 scrollbar-none md:-mx-8 md:px-8">
                  {menu.items.map((item) => (
                    <li key={item.id} className="w-[132px] shrink-0">
                      <Link
                        href={href(item.href)}
                        onClick={() => close()}
                        className="block w-full text-start"
                      >
                        <span className="relative block aspect-[4/5] overflow-hidden bg-sand-200">
                          {item.image && (
                            <Image src={item.image.src} alt="" fill sizes="240px" className="object-cover" style={{ objectPosition: item.image.focus }} />
                          )}
                        </span>
                        <span className="mt-2 block text-[15px] font-medium leading-snug">{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            <ul className="border-t border-line">
              {simpleLinks.map((l) => (
                <li key={l.href} className="border-b border-line">
                  <Link href={href(l.href)} onClick={close} className="type-heading flex min-h-16 items-center">
                    {t.nav[l.label]}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="-mx-3 mt-6">
              <PreferencesPanel />
            </div>
          </nav>
        )}
      </dialog>
    </div>
  );
}
