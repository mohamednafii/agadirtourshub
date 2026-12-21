"use client";

import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { buildMainMenus, fleetLink } from "@/data/navigation";
import { HeaderPopover } from "./HeaderPopover";
import { useNavAction } from "./useNavAction";

export function DesktopNav() {
  const go = useNavAction();
  const catalog = useCatalog();
  const mainMenus = useMemo(() => buildMainMenus(catalog), [catalog]);
  return (
    <nav aria-label="Main" className="hidden xl:block">
      <ul className="flex items-center gap-0.5">
        {mainMenus.map((menu) => (
          <li key={menu.id}>
            <HeaderPopover trigger={menu.label} panelClassName="w-[400px] p-2" triggerClassName="px-2.5 xl:px-3">
              {(close) => (
                <div>
                  <p className="px-3 pb-2 pt-2 text-[13px] leading-5 text-ink-muted">{menu.intro}</p>
                  <ul>
                    {menu.items.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            go(item.action);
                          }}
                          className="flex w-full items-center justify-between gap-4 rounded-md px-3 py-2.5 text-left hover:bg-sand-100 focus-visible:bg-sand-100"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-[15px] font-medium text-ink">{item.label}</span>
                            {item.description && <span className="block truncate text-[13px] text-ink-muted">{item.description}</span>}
                          </span>
                          <ArrowRight className="size-4 shrink-0 text-ink-subtle" aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-1 border-t border-line px-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        go({ type: "anchor", href: menu.sectionHref });
                      }}
                      className="flex w-full items-center gap-1.5 rounded-md px-2 py-2.5 text-sm font-semibold text-ocean-700 hover:bg-ocean-50"
                    >
                      {menu.seeAllLabel}
                      <ArrowRight className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              )}
            </HeaderPopover>
          </li>
        ))}
        <li>
          <a
            href={`/${fleetLink.action.type === "anchor" ? fleetLink.action.href : "#fleet"}`}
            className="inline-flex h-10 items-center whitespace-nowrap rounded-md px-2.5 text-[15px] font-medium text-ink transition-colors hover:bg-sand-100 xl:px-3 group-data-over/hdr:text-white group-data-over/hdr:hover:bg-white/10"
          >
            {fleetLink.label}
          </a>
        </li>
      </ul>
    </nav>
  );
}
