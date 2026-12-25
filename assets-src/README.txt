Source artwork for AgadirToursHub. Edit files here, then run `npm run images`
to regenerate /public/images (photos are exported at native resolution, never
upscaled) plus the app icons and Open Graph image.

hero/           agadir-promenade-kasbah-sunset.png (hero), agadir-bay-sunset-panorama.png (final CTA)
destinations/   agadir-seafront-beach.png (cropped in the script to exclude a third-party vehicle),
                taghazout-surf-village.png, paradise-valley-rock-pools.png,
                essaouira.webp + marrakech.webp (INTERIM, low-res asset-sheet crops)
excursions/     peugeot-traveller-agadir-kasbah.png (private driver day)
transfers/      peugeot-traveller-sunset-riad.png (airport transfers category card)
fleet/          ford-tourneo-custom-agadir-coast.png, peugeot-traveller-moroccan-riad.png
editorial/      real photos under CC0 / CC BY / CC BY-SA licences used across the site; credits in data/photos.ts
                (paradise-valley-swimmer.jpg is NOT used: recognisable people, no release)
sunshine/       the business's own quad photos and video, Timlaline dunes (`npm run images -- client`).
                The web video public/videos/timlaline-quads.mp4 is seconds 4.6-16.9, brightened, looped, no sound
desert-tour/    the business's own evening videos (camels, horses, sea). Kept on this computer only: the repository is
                public and the originals have sound. `node scripts/process-films.mjs` makes public/videos/sunset-*.mp4
activities/     INTERIM low-res asset-sheet crops (134 px tall) — replace before launch
brand/          logo.svg, logo-white.svg (on photos), logo-mark.svg: the current logo, black #111111
                (`npm run images -- logo` rebuilds the icons). logo-original.png and logo.webp: the first logo, kept for reference
icons/, reference/  original asset pack material (not published)
_retired/       replaced sources (Ford corniche hero, Mercedes hero, minibus/VIP/standard renders, old crops) — not published

See docs/LAUNCH-CHECKLIST.md §7 for what is still needed.
