import { getI18n } from "@/lib/i18n/server";
import { DesktopNav } from "./DesktopNav";
import { HeaderShell } from "./HeaderShell";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";

export async function Header() {
  const { t } = await getI18n();
  return (
    <HeaderShell>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        {t.nav.skip}
      </a>
      <div className="gutter flex h-full items-center justify-between gap-6">
        <Logo className="w-[min(186px,50vw)] md:w-[226px]" />
        <DesktopNav />
        <MobileNav />
      </div>
    </HeaderShell>
  );
}
