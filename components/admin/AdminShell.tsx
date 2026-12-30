"use client";

import { CalendarCheck2, Compass, ExternalLink, LayoutDashboard, LogOut, Mail, Menu, Route, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { AdminDictionary } from "@/i18n/admin/fr";
import { cn } from "@/lib/cn";
import { adminFetch, type Admin } from "./api";
import { LangSwitch, useAdminI18n } from "./i18n";
import { Spinner } from "./ui";

const NAV = [
  { href: "/admin", key: "dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", key: "bookings", icon: CalendarCheck2 },
  { href: "/admin/messages", key: "messages", icon: Mail },
  { href: "/admin/experiences", key: "experiences", icon: Compass },
  { href: "/admin/transfers", key: "transfers", icon: Route },
  { href: "/admin/account", key: "account", icon: UserRound },
] as const;

/** The daily screens, in the bar at the bottom of phones and tablets. The others are behind "Menu". */
const isTab = (key: string): key is Exclude<keyof AdminDictionary["nav"]["short"], "more"> => ["dashboard", "bookings", "messages", "experiences"].includes(key);

const tabClass = (active: boolean) =>
  cn("flex h-full w-full flex-col items-center justify-center gap-1 text-[11px] font-semibold max-[360px]:text-[10px]", active ? "text-ocean-700" : "text-ink-muted");

const AdminContext = createContext<Admin | null>(null);

export function useAdmin(): Admin {
  const a = useContext(AdminContext);
  if (!a) throw new Error("useAdmin must be used inside <AdminShell>");
  return a;
}

/**
 * Signed-in area. Checks the session with the API; without one, sends the
 * visitor to /admin/login. (The API protects the data itself — this only
 * decides what to show.)
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useAdminI18n();
  const [admin, setAdmin] = useState<Admin | null>(null);
  // The mobile menu belongs to the page it was opened on: navigating closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === pathname;

  const toLogin = useCallback(() => {
    router.replace(`/admin/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
  }, [router]);

  useEffect(() => {
    adminFetch<Admin>("/auth/me").then(setAdmin, toLogin);
    window.addEventListener("admin:unauthorized", toLogin);
    return () => window.removeEventListener("admin:unauthorized", toLogin);
  }, [toLogin]);

  const logout = async () => {
    await adminFetch("/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
  };

  if (!admin) return <Spinner label={t.nav.checking} />;

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1 p-3">
      {NAV.map(({ href, key, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors max-lg:py-3.5 max-lg:text-base",
            isActive(href) ? "bg-white/12 text-white" : "text-ocean-100/80 hover:bg-white/8 hover:text-white",
          )}
        >
          <Icon className="size-[18px]" aria-hidden />
          {t.nav[key]}
        </Link>
      ))}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-3">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ocean-100/80 hover:bg-white/8 hover:text-white max-lg:py-3.5 max-lg:text-base">
          <ExternalLink className="size-[18px]" aria-hidden />
          {t.nav.site}
        </a>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ocean-100/80 hover:bg-white/8 hover:text-white max-lg:py-3.5 max-lg:text-base">
          <LogOut className="size-[18px]" aria-hidden />
          {t.nav.logout}
        </button>
        <div className="flex items-center justify-between gap-2 px-3 pt-2">
          <p className="min-w-0 truncate text-xs text-ocean-100/60">{admin.email}</p>
          <LangSwitch dark className="shrink-0 max-lg:hidden" />
        </div>
      </div>
    </nav>
  );

  return (
    <AdminContext.Provider value={admin}>
      <div className="min-h-dvh bg-sand-50 lg:grid lg:grid-cols-[248px_1fr]">
        <aside className="sticky top-0 hidden h-dvh flex-col bg-ocean-900 lg:flex">
          <div className="whitespace-nowrap px-5 py-5 font-display text-[17px] font-bold text-white">
            AgadirToursHub <span className="ml-1 rounded bg-sun-500 px-1.5 py-0.5 align-middle text-[11px] text-ocean-950">ADMIN</span>
          </div>
          {nav}
        </aside>

        <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ocean-900 px-4 text-white lg:hidden">
          <span className="font-display font-bold">AgadirToursHub</span>
          <LangSwitch dark />
        </header>
        {menuOpen && <div className="fixed inset-x-0 bottom-0 top-14 z-20 flex flex-col overflow-y-auto overscroll-contain bg-ocean-900 pb-[calc(4rem+env(safe-area-inset-bottom))] lg:hidden">{nav}</div>}

        <main className="min-w-0 px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:px-10 lg:py-8">{children}</main>

        <nav aria-label={t.nav.short.more} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          <ul className="mx-auto grid h-16 max-w-xl grid-cols-5">
            {NAV.map(({ href, key, icon: Icon }) =>
              isTab(key) ? (
                <li key={key}>
                  <Link href={href} onClick={() => setMenuOpenOn(null)} aria-current={!menuOpen && isActive(href) ? "page" : undefined} className={tabClass(!menuOpen && isActive(href))}>
                    <Icon className="size-[22px]" aria-hidden />
                    {t.nav.short[key]}
                  </Link>
                </li>
              ) : null,
            )}
            <li>
              <button type="button" onClick={() => setMenuOpenOn(menuOpen ? null : pathname)} aria-expanded={menuOpen} className={tabClass(menuOpen || !NAV.some((n) => isTab(n.key) && isActive(n.href)))}>
                {menuOpen ? <X className="size-[22px]" aria-hidden /> : <Menu className="size-[22px]" aria-hidden />}
                {t.nav.short.more}
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </AdminContext.Provider>
  );
}
