"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

/** Pages whose first section is a full-bleed photo the header can sit on. */
const OVERLAY_PATHS = new Set(["/"]);

/**
 * Sticky header that is transparent over the hero photo and turns solid white
 * once the page scrolls. While transparent it carries `data-over`, which the
 * header's children read through the `group/hdr` variants
 * (e.g. `group-data-over/hdr:text-white`).
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const overlayPage = OVERLAY_PATHS.has(usePathname());
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    if (!overlayPage) return;
    const update = () => setAtTop(window.scrollY < 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [overlayPage]);

  const over = overlayPage && atTop;

  return (
    <header
      data-over={over ? "" : undefined}
      className={
        "group/hdr sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300 " +
        (over
          ? "border-white/15 bg-transparent"
          : "border-line bg-white/95 shadow-xs backdrop-blur-md supports-[backdrop-filter]:bg-white/90")
      }
    >
      {children}
    </header>
  );
}
