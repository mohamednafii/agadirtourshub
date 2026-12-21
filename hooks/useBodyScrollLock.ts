"use client";

import { useEffect } from "react";

let locks = 0;

/** Locks page scroll while `active` (optionally only below a breakpoint). */
export function useBodyScrollLock(active: boolean, mediaQuery?: string) {
  useEffect(() => {
    if (!active) return;
    if (mediaQuery && !window.matchMedia(mediaQuery).matches) return;
    locks++;
    const { body, documentElement } = document;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    if (locks === 1) {
      body.style.overflow = "hidden";
      if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    }
    return () => {
      locks--;
      if (locks === 0) {
        body.style.overflow = "";
        body.style.paddingRight = "";
      }
    };
  }, [active, mediaQuery]);
}
