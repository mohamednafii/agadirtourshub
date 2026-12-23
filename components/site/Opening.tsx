"use client";

import { usePathname } from "next/navigation";
import { LOGO_LAND, LOGO_MARK } from "@/components/layout/logo-paths";
import { InlineScript } from "@/components/ui/InlineScript";
import { splitLocale } from "@/config/i18n";

/**
 * The opening of the homepage, from night to day: the sun of the logo rises on a
 * black page, the desert appears inside it behind the kasbah, and it opens onto
 * the whole scene while the title climbs behind the riders. All the movements
 * and their times are in globals.css ("Opening").
 *
 * First thing in the page, before the header: the browser draws what it has
 * read, and a header seen before the night would be a flash.
 *
 * Once per visit, on the first page load. Never with reduced motion or without
 * JavaScript. It only covers the page, so nothing waits for it: the text and
 * the photo are already there for search engines, and a click, a key or a
 * scroll ends it. (Not "pointerdown": the search bar would jump to its place
 * under the finger, and the click would miss its button.)
 *
 * The script starts it, then pauses it once the sun is up if the photos or the
 * font are still loading, for 1.8 s at most.
 */
const SCRIPT = `(function () {
  var el = document.currentScript.parentElement, inputs = ["click", "keydown", "wheel", "touchmove"], start, end;
  try {
    if (sessionStorage.getItem("ath-opening") || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    sessionStorage.setItem("ath-opening", "1");
  } catch (e) { return; }
  function set(state) { if (el.dataset.opening !== "done") el.dataset.opening = state; }
  function done() { set("done"); inputs.forEach(function (n) { removeEventListener(n, done); }); }
  function finish(ms) { clearTimeout(end); end = setTimeout(done, ms); }
  set("play");
  finish(8000);
  inputs.forEach(function (n) { addEventListener(n, done, { passive: true }); });
  requestAnimationFrame(function () {
    start = performance.now();
    setTimeout(function () {
      finish(2800);
      if (performance.now() - start > 1150) return;
      var open = false, ready = Array.prototype.map.call(document.querySelectorAll("#hero img"), function (i) {
        return i.complete || new Promise(function (r) { i.addEventListener("load", r); i.addEventListener("error", r); });
      });
      if (document.fonts) ready.push(document.fonts.ready);
      function play() { if (!open) { open = true; set("play"); finish(2800); } }
      set("hold");
      Promise.all(ready).then(play);
      setTimeout(play, 1800);
    }, 700);
  });
})()`;

export function Opening() {
  const { path } = splitLocale(usePathname());
  if (path !== "/") return null;
  return (
    <div aria-hidden className="opening" suppressHydrationWarning>
      <div className="opening-sheet" />
      <div className="opening-lid" />
      <svg viewBox="0 0 64 64" className="opening-land">
        <path d={LOGO_LAND} />
      </svg>
      <div className="opening-sun">
        <svg viewBox="0 0 64 64">
          <path d={LOGO_MARK} />
        </svg>
      </div>
      <InlineScript html={SCRIPT} />
    </div>
  );
}
