import Image from "next/image";
import Link from "next/link";
import { photos } from "@/data/photos";
import { getI18n } from "@/lib/i18n/server";

/** Shown when a trip or a route does not exist (any more). Dark at the top, like the trip pages: the header is white there. */
export async function NotFoundPage() {
  const { t, href } = await getI18n();
  const { title, text, button } = t.server.notFound;
  return (
    <section className="relative isolate -mt-16 flex min-h-[86svh] flex-col justify-end overflow-hidden bg-ink md:-mt-20">
      <Image src={photos.camelShadows.src} alt="" fill sizes="100vw" className="-z-10 object-cover" style={{ objectPosition: photos.camelShadows.focus }} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/45" />
      <div className="gutter flex flex-col gap-8 pb-10 text-white md:flex-row md:items-end md:justify-between md:pb-14">
        <div>
          <h1 className="type-poster text-[clamp(3.75rem,11vw,11rem)] text-white">{title}</h1>
          <p className="mt-6 text-xl">{text}</p>
        </div>
        <Link href={href("/")} className="inline-flex h-16 shrink-0 items-center justify-center bg-white px-10 text-[17px] font-semibold text-ink transition-colors hover:bg-white/85">
          {button}
        </Link>
      </div>
    </section>
  );
}
