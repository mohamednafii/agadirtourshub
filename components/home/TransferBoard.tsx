"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SearchTrigger } from "@/components/booking/SearchTrigger";
import { useI18n } from "@/components/i18n/I18nProvider";
import { InlinePrice } from "@/components/ui/Price";
import { TrackedLink } from "@/components/ui/TrackedLink";
import { cn } from "@/lib/cn";
import type { ImageAsset, Transfer } from "@/types/catalog";

export interface TransferRoute {
  transfer: Transfer;
  image: ImageAsset;
}

/** Routes as a departure board; the photo shows where the highlighted route takes you. */
export function TransferBoard({ routes, title }: { routes: TransferRoute[]; title?: string }) {
  const { t: text, href, minutes } = useI18n();
  const [active, setActive] = useState(0);
  return (
    <div className="grid lg:grid-cols-2">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink lg:aspect-auto lg:min-h-[760px]">
        {routes.map(({ transfer: t, image }, i) => (
          <Image
            key={t.id}
            src={image.src}
            alt={i === active ? image.alt : ""}
            aria-hidden={i !== active}
            fill
            sizes="(min-width: 1024px) 75vw, 130vw"
            className={cn("object-cover transition-opacity duration-700", i === active ? "opacity-100" : "opacity-0")}
            style={{ objectPosition: image.focus }}
          />
        ))}
      </div>

      <div className="flex flex-col justify-center px-5 pt-10 md:px-8 lg:px-12 lg:py-16 xl:px-20">
        <h2 id="transfers-title" className="type-title">
          {title ?? <Link href={href("/transfers")}>{text.home.transfersTitle}</Link>}
        </h2>
        <ul className="mt-8 border-t border-line lg:mt-12">
          {routes.map(({ transfer: t }, i) => (
            <li
              key={t.id}
              className={cn("group relative border-b border-line transition-colors duration-300", i === active ? "text-ink" : "text-ink lg:text-ink-subtle")}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <div className="flex items-baseline justify-between gap-6 py-6">
                <h3 className="text-[1.375rem] leading-tight tracking-[-0.015em] text-inherit md:text-[1.75rem]">
                  <TrackedLink
                    stretched
                    href={href(`/transfers/${t.slug}`)}
                    item={{ id: t.id, name: `${t.fromLabel} to ${t.toLabel}`, list: "Transfers", category: "transfer" }}
                    className="text-start"
                  >
                    {t.fromLabel} <span aria-hidden>{text.arrow}</span>
                    <span className="sr-only">{text.transfer.to}</span> {t.toLabel}
                  </TrackedLink>
                </h3>
                <p className="shrink-0 text-end text-[15px] text-ink-muted">{minutes(t.duration.minMinutes)}</p>
              </div>
              <p className="-mt-4 pb-6 text-[15px] text-ink-muted">
                <InlinePrice pricing={t.pricing} />
              </p>
            </li>
          ))}
        </ul>
        <SearchTrigger
          prefill={{ tab: "transfers" }}
          className="mt-8 self-start text-[17px] font-medium underline decoration-1 underline-offset-[6px] hover:decoration-2"
        >
          {text.home.anotherRoute}
        </SearchTrigger>
      </div>
    </div>
  );
}
