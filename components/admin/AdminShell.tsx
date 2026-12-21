"use client";

import { CalendarCheck2, Compass, ExternalLink, LayoutDashboard, LogOut, Mail, Menu, Route, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { adminFetch, type Admin } from "./api";
import { Spinner } from "./ui";

const NAV = [
  { href: "/admin", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Réservations", icon: CalendarCheck2 },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/experiences", label: "Excursions & activités", icon: Compass },
  { href: "/admin/transfers", label: "Transferts", icon: Route },
  { href: "/admin/account", label: "Mon compte", icon: UserRound },
];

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

  if (!admin) return <Spinner label="Vérification de la session…" />;

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-1 p-3">
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
            isActive(href) ? "bg-white/12 text-white" : "text-ocean-100/80 hover:bg-white/8 hover:text-white",
          )}
        >
          <Icon className="size-[18px]" aria-hidden />
          {label}
        </Link>
      ))}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-3">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ocean-100/80 hover:bg-white/8 hover:text-white">
          <ExternalLink className="size-[18px]" aria-hidden />
          Voir le site
        </a>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ocean-100/80 hover:bg-white/8 hover:text-white">
          <LogOut className="size-[18px]" aria-hidden />
          Se déconnecter
        </button>
        <p className="truncate px-3 pt-1 text-xs text-ocean-100/50">{admin.email}</p>
      </div>
    </nav>
  );

  return (
    <AdminContext.Provider value={admin}>
      <div className="min-h-dvh bg-sand-50 lg:grid lg:grid-cols-[248px_1fr]">
        <aside className="sticky top-0 hidden h-dvh flex-col bg-ocean-900 lg:flex">
          <div className="px-6 py-5 font-display text-lg font-bold text-white">
            AgadirToursHub <span className="ml-1 rounded bg-sun-500 px-1.5 py-0.5 align-middle text-[11px] text-ocean-950">ADMIN</span>
          </div>
          {nav}
        </aside>

        <header className="sticky top-0 z-30 flex items-center justify-between bg-ocean-900 px-4 py-3 text-white lg:hidden">
          <span className="font-display font-bold">AgadirToursHub Admin</span>
          <button onClick={() => setMenuOpenOn(menuOpen ? null : pathname)} aria-expanded={menuOpen} aria-label="Menu" className="inline-flex size-10 items-center justify-center rounded-lg hover:bg-white/10">
            {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </header>
        {menuOpen && <div className="fixed inset-x-0 bottom-0 top-16 z-20 flex flex-col overflow-y-auto bg-ocean-900 lg:hidden">{nav}</div>}

        <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </AdminContext.Provider>
  );
}
