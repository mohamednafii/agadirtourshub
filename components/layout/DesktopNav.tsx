"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { useI18n } from "@/components/i18n/I18nProvider";
import { buildMainMenus, simpleLinks } from "@/data/navigation";
import { HeaderPopover } from "./HeaderPopover";
import { PreferencesMenu } from "./HeaderUtilities";

const linkCls =
  "inline-flex h-11 items-center px-3.5 text-[15px] font-medium text-ink underline-offset-[6px] hover:underline group-data-over/hdr:text-white";

/** Day trips and activities open as a strip of photos; the rest are plain links. */
export function DesktopNav() {
  const catalog = useCatalog();
  const { t, href } = useI18n();
  const menus = useMemo(() => buildMainMenus(catalog, t.nav), [catalog, t]);

  return (
    <nav aria-label={t.nav.main} className="-me-3.5 hidden lg:block">
      <ul className="flex items-center">
        {menus.map((menu) => (
          <li key={menu.id}>
            <HeaderPopover trigger={menu.label} align="end" panelClassName="p-5">
              {(close) => (
                <>
                <ul className="flex gap-4">
                  {menu.items.slice(0, 5).map((item) => (
                    <li key={item.id}>
                      <Link
                        href={href(item.href)}
                        onClick={() => close()}
                        className="group/item block w-[152px] text-start xl:w-[168px]"
                      >
                        <span className="relative block aspect-[4/5] overflow-hidden bg-sand-200">
                          {item.image && (
                            <Image
                              src={item.image.src}
                              alt=""
                              fill
                              sizes="280px"
                              className="object-cover transition-transform duration-700 ease-out-soft group-hover/item:scale-105"
                              style={{ objectPosition: item.image.focus }}
                            />
                          )}
                        </span>
                        <span className="mt-3 block text-[15px] font-medium leading-snug text-ink">{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={href(menu.all.href)} onClick={() => close()} className="mt-5 inline-block text-[15px] font-medium underline decoration-1 underline-offset-[6px] hover:decoration-2">
                  {menu.all.label}
                </Link>
                </>
              )}
            </HeaderPopover>
          </li>
        ))}
        {simpleLinks.map((l) => (
          <li key={l.href}>
            <Link href={href(l.href)} className={linkCls}>
              {t.nav[l.label]}
            </Link>
          </li>
        ))}
        <li>
          <PreferencesMenu />
        </li>
      </ul>
    </nav>
  );
}
