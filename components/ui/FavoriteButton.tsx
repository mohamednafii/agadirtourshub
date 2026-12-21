"use client";

import { Heart } from "lucide-react";
import { toggleFavorite, useFavorites } from "@/hooks/useFavorites";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

export function FavoriteButton({ id, name, className }: { id: string; name: string; className?: string }) {
  const favorites = useFavorites();
  const saved = favorites.includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={() => {
        const now = toggleFavorite(id);
        if (now) track({ name: "add_to_wishlist", params: { item_id: id, item_name: name } });
      }}
      className={cn(
        "z-[2] inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-ocean-900 shadow-xs ring-1 ring-ocean-900/5 transition-transform hover:scale-105 active:scale-95",
        className,
      )}
    >
      <Heart className={cn("size-[18px] transition-colors", saved && "fill-sun-500 text-sun-600")} aria-hidden />
    </button>
  );
}
