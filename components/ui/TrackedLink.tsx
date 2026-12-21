"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

interface TrackedLinkProps {
  href: string;
  /** Analytics: the item being selected. */
  item: { id: string; name: string; list: string; category?: string };
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  /** Makes the whole parent card clickable via an overlay pseudo-element. */
  stretched?: boolean;
}

/** Link to a product page that records a GA4 `select_item` event. */
export function TrackedLink({ href, item, className, children, stretched, ...rest }: TrackedLinkProps) {
  return (
    <Link
      href={href}
      aria-label={rest["aria-label"]}
      className={[className, stretched ? "after:absolute after:inset-0 after:content-['']" : ""].filter(Boolean).join(" ")}
      onClick={() =>
        track({
          name: "select_item",
          params: { item_id: item.id, item_name: item.name, item_list_name: item.list, item_category: item.category },
        })
      }
    >
      {children}
    </Link>
  );
}
