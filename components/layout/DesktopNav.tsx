"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { useI18n } from "@/components/i18n/I18nProvider";
import { PhotoStrips } from "@/components/ui/PhotoStrips";
import { buildMainMenus, simpleLinks } from "@/data/navigation";
import { HeaderPopover } from "./HeaderPopover";
import { PreferencesMenu } from "./HeaderUtilities";

const linkCls =
  "inline-flex h-11 items-center px-3.5 text-[15px] font-medium text-ink underline-offset-[6px] hover:underline group-data-over/hdr:text-white";

const tileCls = "block w-[152px] text-start xl:w-[168px]";

/**
 * Day trips and activities open as a row of five photos; the rest are plain links.
 * With more than five, the last one stands for all the others: a tile of strips.
 */
export function DesktopNav() {
  const catalog = useCatalog();
  const { t, href } = useI18n();
  const menus = useMemo(() => buildMainMenus(catalog, t.nav), [catalog, t]);

  return (
    <nav aria-label={t.nav.main} className="-me-3.5 hidden lg:block">
      <ul className="flex items-center">
        {menus.map((menu) => (
          <li key={menu.id}>
            <HeaderPopover trigger={menu.label} align="page" panelClassName="p-5">
              {(close) => (
                <>
                <ul className="flex gap-4">
                  {menu.items.slice(0, menu.items.length > 5 ? 4 : 5).map((item) => (
                    <li key={item.id}>
                      <Link
                        href={href(item.href)}
                        onClick={() => close()}
                        className={`group/item ${tileCls}`}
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
                  {menu.items.length > 5 && (
                    <li>
                      <Link href={href(menu.all.href)} onClick={() => close()} className={`group/all ${tileCls}`}>
                        <PhotoStrips images={menu.items.slice(4, 10).flatMap((item) => item.image ?? [])} sizes="280px" className="aspect-[4/5] gap-0.5" />
                        <span className="mt-3 flex items-start justify-between gap-2 text-[15px] font-medium leading-snug text-ink">
                          <span className="underline decoration-1 underline-offset-[5px] group-hover/all:decoration-2">{menu.all.label}</span>
                          <ArrowRight aria-hidden strokeWidth={1.75} className="size-5 shrink-0 transition-transform duration-300 group-hover/all:translate-x-1 rtl:-scale-x-100 rtl:group-hover/all:-translate-x-1" />
                        </span>
                      </Link>
                    </li>
                  )}
                </ul>
                {menu.items.length <= 5 && (
                  <Link href={href(menu.all.href)} onClick={() => close()} className="mt-5 inline-block text-[15px] font-medium underline decoration-1 underline-offset-[6px] hover:decoration-2">
                    {menu.all.label}
                  </Link>
                )}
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
