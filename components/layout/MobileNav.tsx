"use client";

import { ChevronDown, Globe, Menu, UserRound, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import { buildMainMenus, fleetLink } from "@/data/navigation";
import { useCurrency } from "@/hooks/usePreferences";
import { MyBookingsPanel, PreferencesPanel, SupportLinks } from "./HeaderUtilities";
import { useNavAction } from "./useNavAction";

export function MobileNav() {
  const ref = useRef<HTMLDialogElement>(null);
  // The menu body is only mounted while open, so its ~200 nodes are not
  // parsed or hydrated on every page load.
  const [open, setOpen] = useState(false);
  const go = useNavAction();
  const catalog = useCatalog();
  const mainMenus = useMemo(() => buildMainMenus(catalog), [catalog]);
  const currency = useCurrency();
  const close = () => ref.current?.close();

  const summaryCls =
    "flex min-h-14 cursor-pointer items-center justify-between gap-3 px-5 text-[17px] font-semibold text-ocean-900 focus-ring-inset";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
        aria-label="Open menu"
        aria-haspopup="dialog"
        className="inline-flex size-11 items-center justify-center rounded-md text-ocean-900 transition-colors hover:bg-sand-100 xl:hidden group-data-over/hdr:text-white group-data-over/hdr:hover:bg-white/10"
      >
        <Menu className="size-6" aria-hidden />
      </button>

      <dialog
        ref={ref}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === ref.current) close();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-[420px] overflow-hidden bg-white p-0 text-ink backdrop:bg-ocean-950/50 open:flex open:flex-col"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <p className="font-display text-lg font-bold text-ocean-900">Menu</p>
          <button
            type="button"
            onClick={close}
            aria-label="Close menu"
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-sand-100"
          >
            <X className="size-6" aria-hidden />
          </button>
        </div>

        {open && (
          <nav aria-label="Mobile" className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
            <ul className="divide-y divide-line border-b border-line">
              {mainMenus.map((menu) => (
                <li key={menu.id}>
                  <details name="mobile-nav" className="group">
                    <summary className={summaryCls}>
                      {menu.label}
                      <ChevronDown className="size-5 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <ul className="pb-3">
                      {menu.items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => {
                              close();
                              go(item.action);
                            }}
                            className="flex min-h-12 w-full flex-col justify-center px-5 py-2 text-left hover:bg-sand-50 focus-ring-inset"
                          >
                            <span className="text-[15px] font-medium text-ink">{item.label}</span>
                            {item.description && <span className="text-[13px] text-ink-muted">{item.description}</span>}
                          </button>
                        </li>
                      ))}
                      <li>
                        <button
                          type="button"
                          onClick={() => {
                            close();
                            go({ type: "anchor", href: menu.sectionHref });
                          }}
                          className="flex min-h-12 w-full items-center px-5 text-left text-[15px] font-semibold text-ocean-700 focus-ring-inset"
                        >
                          {menu.seeAllLabel} →
                        </button>
                      </li>
                    </ul>
                  </details>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    go(fleetLink.action);
                  }}
                  className={`${summaryCls} w-full`}
                >
                  {fleetLink.label}
                </button>
              </li>
              <li>
                <details name="mobile-nav" className="group">
                  <summary className={summaryCls}>
                    <span className="inline-flex items-center gap-2.5">
                      <UserRound className="size-5 text-ink-muted" aria-hidden />
                      My bookings
                    </span>
                    <ChevronDown className="size-5 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <MyBookingsPanel />
                </details>
              </li>
              <li>
                <details name="mobile-nav" className="group">
                  <summary className={summaryCls}>
                    <span className="inline-flex items-center gap-2.5">
                      <Globe className="size-5 text-ink-muted" aria-hidden />
                      Language & currency
                      <span className="text-sm font-medium text-ink-muted">EN · {currency}</span>
                    </span>
                    <ChevronDown className="size-5 text-ink-muted transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <PreferencesPanel />
                </details>
              </li>
            </ul>

            <div className="px-3 py-5">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted">Help & support</p>
              <SupportLinks onNavigate={close} context="mobile_menu" />
            </div>
          </nav>
        )}
      </dialog>
    </>
  );
}
