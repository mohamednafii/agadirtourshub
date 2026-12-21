import { DesktopNav } from "./DesktopNav";
import { HeaderShell } from "./HeaderShell";
import { HelpMenu, MyBookingsMenu, PreferencesMenu } from "./HeaderUtilities";
import { Logo } from "./Logo";
import { MobileNav } from "./MobileNav";

export function Header() {
  return (
    <HeaderShell>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ocean-700 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <div className="container-page flex h-16 items-center gap-4 md:h-[72px] xl:gap-5">
        <Logo tone="adaptive" priority className="w-[196px] shrink-0 sm:w-[228px] xl:w-[220px]" />
        <div className="flex min-w-0 flex-1 justify-center">
          <DesktopNav />
        </div>
        <div className="hidden items-center gap-1 xl:flex">
          <HelpMenu />
          <PreferencesMenu />
          <div className="ml-1">
            <MyBookingsMenu />
          </div>
        </div>
        <MobileNav />
      </div>
    </HeaderShell>
  );
}
