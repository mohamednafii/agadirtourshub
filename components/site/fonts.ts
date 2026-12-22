import { IBM_Plex_Sans_Arabic, Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";

const latin = Instrument_Sans({ subsets: ["latin"], axes: ["wdth"], display: "swap" });
// Only downloaded where Arabic letters are shown.
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], display: "swap", preload: false, adjustFontFallback: false });

/**
 * Fonts of the public website, read by `.site` in globals.css. The Arabic one
 * goes before the system fallback of the Latin one, which has Arabic letters too.
 */
const [family, ...fallback] = latin.style.fontFamily.split(",");
export const siteFonts = { "--font-site": [family, arabic.style.fontFamily, ...fallback].join(",") } as CSSProperties;
