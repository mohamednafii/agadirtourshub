"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { splitLocale } from "@/config/i18n";

/**
 * Sticky header. It sits transparent on the opening photo of the homepage
 * (pale sky, dark text) and of the trip pages (dark photo, white text), and
 * turns solid white once the page scrolls. While the text must be white it
 * carries `data-over`, read by its children through `group-data-over/hdr:*`.
 * On phones a field opens as a sheet over the whole screen: the header goes under it.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const { path } = splitLocale(usePathname());
  const onDark = /^\/(excursions|activities|transfers)\//.test(path);
  const overlayPage = path === "/" || onDark;
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    if (!overlayPage) return;
    const update = () => setAtTop(window.scrollY < 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [overlayPage]);

  const clear = overlayPage && atTop;

  return (
    <header
      data-over={clear && onDark ? "" : undefined}
      className={`group/hdr sticky top-0 z-40 h-(--header-h) transition-colors duration-300 [--header-h:64px] max-md:in-[body:has(main_[role=dialog])]:z-10 md:[--header-h:80px] ${clear ? "bg-transparent" : "bg-white"}`}
    >
      {children}
    </header>
  );
}
