import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/cn";
import { LOGO_MARK, LOGO_WORD } from "./logo-paths";

/**
 * The logo: the kasbah hill above the bay, inside the sun, then the name.
 * Drawn in the page, so it is sharp at any size and there is nothing to load.
 *
 * In the header it turns white while it sits on a dark photo (`data-over` on
 * the `group/hdr` header).
 */
export async function Logo({ className }: { className?: string }) {
  const { t, href } = await getI18n();
  return (
    <Link href={href("/")} aria-label={t.nav.home} className={cn("inline-flex shrink-0 items-center", className)}>
      <svg viewBox="0 0 414 64" aria-hidden className="h-auto w-full overflow-visible fill-ink transition-colors duration-300 group-data-over/hdr:fill-white">
        <path d={LOGO_MARK} className="fill-brand transition-colors duration-300 group-data-over/hdr:fill-white" />
        <path d={LOGO_WORD} transform="translate(78 46.6) scale(.6)" />
      </svg>
    </Link>
  );
}
