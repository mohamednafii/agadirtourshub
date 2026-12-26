import type { TripCatalog } from "@/lib/catalog";
import type { Experience, FilmSet, ImageAsset, PhotoSlot } from "@/types/catalog";

/**
 * Editorial photography.
 *
 * Real photos under free licences (CC0 / public domain / CC BY / CC BY-SA), used until
 * the business uploads its own from the admin: an uploaded photo always wins
 * (see `withEditorialPhotos`). Built by `npm run images -- editorial` from
 * assets-src/editorial. CC BY and CC BY-SA photos must stay credited on /credits.
 */

interface Credit {
  author: string;
  license: "CC0" | "Public domain" | "CC BY 2.0" | "CC BY-SA 2.0" | "CC BY-SA 3.0" | "CC BY-SA 4.0";
  source: string;
}

interface EditorialPhoto extends ImageAsset {
  credit: Credit;
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const wp = (id: string) => `https://wordpress.org/photos/photo/${id}/`;

function photo(name: string, width: number, height: number, alt: string, credit: Credit, focus?: string): EditorialPhoto {
  return { src: `/images/editorial/${name}.webp`, width, height, alt, credit, ...(focus ? { focus } : {}) };
}

const cowper = (file: string): Credit => ({ author: "Heather Cowper", license: "CC BY 2.0", source: commons(file) });

export const photos = {
  riders: photo("camel-riders-dust", 2880, 1915, "Travellers on camels crossing a windswept plain in Morocco, mountains fading into the dust", { author: "Vaida Tamošauskaitė", license: "CC0", source: commons("Sahara_Desert_Tours_Morocco,_Marrakech.jpg") }, "62% 50%"),
  gorge: photo("paradise-valley-gorge", 1920, 1440, "Turquoise pool below the red cliffs of Paradise Valley", cowper("Paradise_Valley,_Morocco_(8620574392).jpg"), "50% 85%"),
  pool: photo("paradise-valley-pool", 1920, 1440, "Green water winding between white rocks and cliffs in Paradise Valley", cowper("Paradise_Valley,_Morocco_(8620554652).jpg"), "49% 62%"),
  river: photo("paradise-valley-river", 1920, 1440, "River bed and wooded slopes in Paradise Valley", cowper("Paradise_Valley,_Morocco_(8629356280).jpg")),
  port: photo("essaouira-port", 1920, 1282, "Blue fishing boats below the fortress in Essaouira’s port", { author: "Mustang Joe", license: "CC0", source: commons("Essaouira_Fishing_Boats.jpg") }, "44% 50%"),
  boats: photo("essaouira-boats", 1920, 1282, "Rows of blue wooden fishing boats in Essaouira", { author: "Mustang Joe", license: "CC0", source: commons("Fishing_boats_of_Essaouira_-_Morocco.jpg") }),
  fort: photo("essaouira-fort", 1920, 2560, "A single blue boat in front of Essaouira’s sea fort", { author: "Vojonax33", license: "CC0", source: commons("Fortress_and_Blue_Boat_in_Essaouira.jpg") }, "50% 70%"),
  souk: photo("essaouira-souk", 1920, 1542, "Lane of lantern and ironwork stalls in Essaouira’s medina", { author: "Mounir Neddi", license: "CC0", source: commons("Artistic_blacksmithing_Essaouira_(ancienne_Mogador)_7.jpg") }),
  ramparts: photo("essaouira-ramparts", 1920, 1278, "Whitewashed houses behind the stone ramparts of Essaouira", { author: "Mounir Neddi", license: "CC0", source: commons("Sqallla_of_Essaouira_(ancienne_Mogador)_20.jpg") }),
  taghazout: photo("taghazout-boats", 1920, 1440, "Blue boats on the beach below Taghazout village", cowper("Blue_fishing_boats_in_Taghazout,_Morocco_(8628196631).jpg"), "60% 60%"),
  camelBeach: photo("taghazout-camel", 1920, 1440, "Saddled camel on the beach at Taghazout", cowper("Camel_on_the_beach_at_Taghazout_(8591453987).jpg"), "82% 60%"),
  koutoubia: photo("marrakech-koutoubia", 1920, 1440, "Koutoubia minaret at sunset in Marrakech", { author: "Forbes Johnston", license: "CC BY 2.0", source: commons("Day_2_-_sunset_at_the_Kutubiyya_Mosque,_Marrakech,_Morocco_2010_-_Flickr_-_ambabheg.jpg") }, "28% 60%"),
  lanterns: photo("souk-lanterns", 1920, 1278, "Brass lanterns glowing in a Moroccan souk", { author: "Florian Bernhardt", license: "CC0", source: commons("Marrakesh,_Morocco_(Unsplash_bnXUaEq9xYQ).jpg") }),
  spices: photo("souk-spices", 2048, 1180, "Colourful sacks of dried flowers and spices in a Moroccan market", { author: "WordPress Photo Directory", license: "CC0", source: wp("5306213efb") }),
  road: photo("atlas-road", 1920, 1280, "Road winding over the Atlas mountains", { author: "Steven Striegel", license: "CC0", source: commons("Morocco_(Unsplash_RNFYgZtlLn8).jpg") }),
  surf: photo("surfing", 1920, 1920, "Surfer throwing spray off the top of a blue wave", { author: "Thomas Ashlock", license: "CC0", source: commons("Adrenaline_(Unsplash).jpg") }, "50% 45%"),
  horses: photo("essaouira-rider", 2880, 1800, "Rider on a black horse at the water’s edge in Essaouira", { author: "flowcomm", license: "CC BY 2.0", source: commons("Horse_riding,_Essaouira,_Morocco.jpg") }, "41% 50%"),
  greyHorses: photo("essaouira-grey-horses", 1024, 683, "Two grey horses head to head on the beach in Essaouira", { author: "Jesus Del Toro", license: "CC BY 2.0", source: "https://www.flickr.com/photos/67046400@N08/6393944823" }, "62% 50%"),
  horseSand: photo("essaouira-horse-sand", 768, 1024, "Bridled horse looking out over the sand in Essaouira", { author: "NinaIngenkamp", license: "CC BY 2.0", source: "https://www.flickr.com/photos/41217014@N00/7045772765" }, "50% 72%"),
  dunesSunset: photo("dunes-sunset", 1920, 1280, "Camels and their guide in the dunes as the sun goes down", { author: "Flávio Eiró", license: "CC BY 2.0", source: commons("Erg_Chebbi,_Morocco1.jpg") }, "68% 50%"),
  camelShadows: photo("dunes-shadows", 1920, 1280, "Long shadows of camel riders on orange sand", { author: "Mike Prince", license: "CC BY 2.0", source: commons("Camel_Shadows_(4803940181).jpg") }, "60% 60%"),
  dunes: photo("dunes", 1920, 1440, "Golden dunes with long afternoon shadows", { author: "cattan2011", license: "CC BY 2.0", source: commons("Erg_Chebbi,_Sahara_Desert,_Morocco,_摩洛哥_-_49678271948.jpg") }, "60% 50%"),
  sandboard: photo("sandboarding", 1920, 1440, "Sandboarder riding down a dune in a straw hat", { author: "Ollie Harridge", license: "CC BY 2.0", source: commons("Sandboarding_in_Chile.jpg") }, "56% 50%"),
  tea: photo("mint-tea", 2048, 1355, "Silver teapot and glass of Moroccan mint tea", { author: "WordPress Photo Directory", license: "CC0", source: wp("7316225090") }, "60% 50%"),
  // Same models and colour as the company's vans, not the vans themselves.
  ford: photo("van-ford-tourneo", 2880, 1806, "Black Ford Tourneo Custom, seen from the front", { author: "Vauxford", license: "CC BY-SA 4.0", source: commons("2018_Ford_Tourneo_Custom_Titanium_X_TDCi_2.0_Front.jpg") }, "6% 60%"),
  peugeot: photo("van-peugeot-traveller", 2880, 1920, "Black Peugeot Traveller on the road, seen from the front", { author: "Ethan Llamas", license: "CC BY-SA 4.0", source: commons("Peugeot_Traveller_Z0_2.0_Premium_Nera_Black_01.jpg") }, "52% 60%"),
  peugeotRear: photo("van-peugeot-traveller-rear", 2880, 1920, "Black Peugeot Traveller driving away", { author: "Ethan Llamas", license: "CC BY-SA 4.0", source: commons("Peugeot_Traveller_Z0_2.0_Premium_Nera_Black_02.jpg") }, "50% 60%"),
  bay: photo("agadir-bay", 2733, 1950, "Agadir’s marina, port and long beach from the Agadir Oufella hill", { author: "Marco Riss", license: "CC BY-SA 3.0", source: commons("Agadir_Areal_view_cropped.jpg") }, "40% 60%"),
  baySunset: photo("agadir-bay-sunset", 2880, 2160, "Last light over Agadir’s bay and port", { author: "Anthere", license: "CC BY-SA 4.0", source: commons("Photos_by_Anthere_at_Wiki_Indaba_2023_13.jpg") }, "40% 55%"),
  argan: photo("argan-women", 1514, 1024, "Two women grinding argan nuts by hand on stone mills", { author: "Chrumps", license: "CC BY-SA 4.0", source: commons("Argane_oil_production.jpg") }),
  soukElHad: photo("souk-el-had", 1920, 1280, "Covered alley of stalls in Souk El Had, Agadir", { author: "Krzysztof Belczyński", license: "CC BY-SA 2.0", source: commons("Maroko_(25331494614).jpg") }),
  skala: photo("essaouira-skala", 2880, 1920, "Old cannons along the sea wall of the Skala in Essaouira", { author: "Patrick Nouhailler", license: "CC BY-SA 3.0", source: commons("16th_Century_Portguese_Cannons_-_panoramio_(4).jpg") }),
  crocodile: photo("crocodile", 2048, 1151, "Crocodile with its jaws wide open", { author: "WordPress Photo Directory", license: "CC0", source: wp("3036a2100a") }),
  tagine: photo("tagine", 1920, 1440, "Vegetable tagine steaming on a tiled table", { author: "Znethru", license: "Public domain", source: commons("ZnuTjn2a.jpg") }, "50% 60%"),
  juice: photo("orange-juice", 1536, 2048, "Two glasses of fresh orange juice", { author: "WordPress Photo Directory", license: "CC0", source: wp("1996a70dcc") }, "50% 62%"),
  surfboard: photo("surfboard", 2048, 1536, "Surfboard in the shallows at the end of the day", { author: "WordPress Photo Directory", license: "CC0", source: wp("7056b1eebc") }, "70% 70%"),
} satisfies Record<string, EditorialPhoto>;

/**
 * The business's own pictures (assets-src/sunshine): its quads on the Timlaline
 * dunes. Portrait and 928 px wide, so they are shown in tall frames, never
 * stretched across the page. No credit needed.
 */
const own = (name: string, alt: string, focus: string, film?: string): ImageAsset => ({ src: `/images/client/${name}.webp`, width: 928, height: 1600, alt, focus, ...(film ? { film } : {}) });

const QUAD_FILM = "/videos/timlaline-quads.mp4";

export const ownPhotos = {
  pair: own("timlaline-quads-pair", "Two quads riding down the Timlaline dunes at sunset", "50% 62%"),
  pairFilm: own("timlaline-quads-pair", "Two quads riding down the Timlaline dunes at sunset", "50% 62%", QUAD_FILM),
  teal: own("timlaline-quad-teal", "Rider on a green quad crossing the dunes at dusk", "40% 62%"),
  red: own("timlaline-quad-red", "Rider on a red quad waving on a dune track", "60% 62%"),
  redFilm: own("timlaline-quad-red", "Rider on a red quad waving on a dune track", "60% 58%", QUAD_FILM),
  portrait: own("timlaline-rider", "Rider in helmet and goggles making a peace sign on a red quad", "60% 58%"),
  crew: own("timlaline-crew", "Group getting ready beside their quads in the dunes", "50% 56%"),
} satisfies Record<string, ImageAsset>;

const film = (name: string, width: number, height: number, alt: string): ImageAsset => ({ src: `/images/client/${name}.webp`, width, height, alt, film: `/videos/${name}.mp4` });

const caravan = film("sunset-caravan", 558, 992, "Camels led along the beach in front of the setting sun");
const camelRide = film("sunset-camel-ride", 832, 464, "Three riders on camels by the waves at sunset");
const waves = film("sunset-waves", 832, 464, "Waves rolling in under an orange sunset");
const horses = film("sunset-horses", 576, 320, "Group of horse riders crossing the beach at dusk");
const twoRiders = film("sunset-riders", 576, 324, "Two horse riders on the beach at sunset");

/**
 * The business's evening videos (scripts/process-films.mjs). Filmed on the beach, not in the dunes: the title says so.
 * Five films or three, the first a tall one, or two wide ones (components/trip/TripFilms.tsx).
 */
export const filmSets = {
  camels: { title: "Sunset on the coast", films: [caravan, camelRide, waves] },
  horses: { title: "Sunset on the coast", films: [horses, twoRiders] },
  coast: {
    title: "Sunset on the coast",
    films: [
      caravan,
      camelRide,
      waves,
      horses,
      twoRiders,
    ],
  },
} satisfies Record<string, FilmSet>;

/**
 * Per experience code: the cover, the gallery, and a photo for each step of
 * the day (matched by the step's title, so a renamed step just loses its photo).
 */
const EXPERIENCE_PHOTOS: Record<string, { cover: ImageAsset; sides?: ImageAsset[]; gallery?: ImageAsset[]; films?: FilmSet; stops?: Record<string, ImageAsset> }> = {
  "paradise-valley": {
    cover: photos.pool,
    gallery: [photos.river, photos.road],
    stops: { "Argan cooperative": photos.argan, "Natural pools": photos.gorge, "Lunch at the auberge": photos.tagine, "Fresh juice": photos.juice },
  },
  "essaouira-day-trip": {
    cover: photos.port,
    gallery: [photos.ramparts, photos.fort],
    stops: { "Coast road to Essaouira": photos.taghazout, "Medina & souks": photos.souk, "Skala ramparts": photos.skala, "Fishing port": photos.boats },
  },
  "agadir-city-tour": {
    cover: photos.bay,
    gallery: [photos.spices, photos.lanterns],
    stops: { Crocoparc: photos.crocodile, "Souk El Had": photos.soukElHad, "Agadir Oufella": photos.baySunset },
  },
  "timlaline-sunset": {
    cover: ownPhotos.pairFilm,
    sides: [ownPhotos.red, ownPhotos.teal],
    films: filmSets.coast,
    gallery: [ownPhotos.portrait, photos.camelShadows],
    stops: { "Arrival in the dunes": ownPhotos.crew, "Quad riding": ownPhotos.teal, "Camel riding": photos.dunesSunset, Sandboarding: photos.sandboard, "Tea time with the sunset": photos.tea },
  },
  "quad-biking": {
    cover: ownPhotos.teal,
    sides: [ownPhotos.red, ownPhotos.pair],
    stops: { "Helmet on": ownPhotos.crew, "Into the dunes": ownPhotos.redFilm, "Stop at the top": ownPhotos.portrait },
  },
  "camel-riding": { cover: photos.camelBeach, films: filmSets.camels, gallery: [photos.camelShadows, photos.dunesSunset] },
  "horse-riding": { cover: photos.horses, films: filmSets.horses, gallery: [photos.greyHorses, photos.horseSand] },
  "surf-lessons": { cover: photos.surf, gallery: [photos.taghazout, photos.surfboard] },
  sandboarding: { cover: photos.sandboard, gallery: [photos.dunes, photos.camelShadows] },
};

/** Where a transfer goes, by destination location id. */
const DESTINATION_PHOTOS: Record<string, ImageAsset> = {
  taghazout: photos.taghazout,
  essaouira: photos.port,
  "marrakech-city": photos.koutoubia,
  "rak-airport": photos.koutoubia,
  "paradise-valley": photos.gorge,
  "aga-airport": photos.peugeot,
  "agadir-centre": photos.bay,
  "agadir-bay": photos.bay,
  "agadir-marina": photos.baySunset,
};

export function transferPhoto(toLocationId: string): ImageAsset {
  return DESTINATION_PHOTOS[toLocationId] ?? photos.road;
}

/** Photos that shipped with the code; anything else was uploaded by the business. */
const isBuiltIn = (image: ImageAsset | null) => !image || image.src.startsWith("/images/");

function withPhotos(e: Experience): Experience {
  const set = EXPERIENCE_PHOTOS[e.id];
  if (!set) return e;
  const image = isBuiltIn(e.image) ? set.cover : e.image;
  if (!e.details) return { ...e, image };
  const uploaded = e.details.gallery.filter((s) => s.image);
  const extra: PhotoSlot[] = uploaded.length ? [] : (set.gallery ?? []).map((p) => ({ hint: p.alt, image: p }));
  const itinerary = e.details.itinerary.map((s) => {
    const stop = set.stops?.[s.title];
    return stop ? { ...s, image: stop } : s;
  });
  // The side photos go with our cover only, not with a cover the business uploaded.
  const heroSides = image === set.cover ? set.sides : undefined;
  return { ...e, image, details: { ...e.details, itinerary, gallery: [...uploaded, ...extra], heroSides, films: set.films } };
}

/** Fills the photos the business has not uploaded yet. */
export function withEditorialPhotos(catalog: TripCatalog): TripCatalog {
  return { ...catalog, excursions: catalog.excursions.map(withPhotos), activities: catalog.activities.map(withPhotos) };
}
