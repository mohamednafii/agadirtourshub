import type { TripCatalog } from "@/lib/catalog";
import type { Experience, FilmSet, ImageAsset, PhotoSlot } from "@/types/catalog";

/**
 * Editorial photography.
 *
 * Real photos under free licences (CC0 / public domain / CC BY / CC BY-SA), used until
 * the business uploads its own from the admin: an uploaded photo always wins
 * (see `withEditorialPhotos`). Built by `npm run images -- editorial` from
 * assets-src/editorial. CC BY and CC BY-SA photos must stay credited on /credits.
 *
 * Every photo of a trip was taken in Morocco: check where it comes from before adding one.
 */

interface Credit {
  author: string;
  license: "CC0" | "Public domain" | "CC BY 2.0" | "CC BY 3.0" | "CC BY 4.0" | "CC BY-SA 2.0" | "CC BY-SA 3.0" | "CC BY-SA 4.0";
  source: string;
}

interface EditorialPhoto extends ImageAsset {
  credit: Credit;
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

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
  road: photo("atlas-road", 1920, 1280, "Road winding over the Atlas mountains", { author: "Steven Striegel", license: "CC0", source: commons("Morocco_(Unsplash_RNFYgZtlLn8).jpg") }),
  horses: photo("essaouira-rider", 2880, 1800, "Rider on a black horse at the water’s edge in Essaouira", { author: "flowcomm", license: "CC BY 2.0", source: commons("Horse_riding,_Essaouira,_Morocco.jpg") }, "41% 50%"),
  greyHorses: photo("essaouira-grey-horses", 1024, 683, "Two grey horses head to head on the beach in Essaouira", { author: "Jesus Del Toro", license: "CC BY 2.0", source: "https://www.flickr.com/photos/67046400@N08/6393944823" }, "62% 50%"),
  horseSand: photo("essaouira-horse-sand", 768, 1024, "Bridled horse looking out over the sand in Essaouira", { author: "NinaIngenkamp", license: "CC BY 2.0", source: "https://www.flickr.com/photos/41217014@N00/7045772765" }, "50% 72%"),
  dunesSunset: photo("dunes-sunset", 1920, 1280, "Camels and their guide in the dunes as the sun goes down", { author: "Flávio Eiró", license: "CC BY 2.0", source: commons("Erg_Chebbi,_Morocco1.jpg") }, "68% 50%"),
  camelShadows: photo("dunes-shadows", 1920, 1280, "Long shadows of camel riders on orange sand", { author: "Mike Prince", license: "CC BY 2.0", source: commons("Camel_Shadows_(4803940181).jpg") }, "60% 60%"),
  dunes: photo("dunes", 1920, 1440, "Golden dunes with long afternoon shadows", { author: "cattan2011", license: "CC BY 2.0", source: commons("Erg_Chebbi,_Sahara_Desert,_Morocco,_摩洛哥_-_49678271948.jpg") }, "60% 50%"),
  // Same models and colour as the company's vans, not the vans themselves.
  ford: photo("van-ford-tourneo", 2880, 1806, "Black Ford Tourneo Custom, seen from the front", { author: "Vauxford", license: "CC BY-SA 4.0", source: commons("2018_Ford_Tourneo_Custom_Titanium_X_TDCi_2.0_Front.jpg") }, "6% 60%"),
  peugeot: photo("van-peugeot-traveller", 2880, 1920, "Black Peugeot Traveller on the road, seen from the front", { author: "Ethan Llamas", license: "CC BY-SA 4.0", source: commons("Peugeot_Traveller_Z0_2.0_Premium_Nera_Black_01.jpg") }, "52% 60%"),
  peugeotRear: photo("van-peugeot-traveller-rear", 2880, 1920, "Black Peugeot Traveller driving away", { author: "Ethan Llamas", license: "CC BY-SA 4.0", source: commons("Peugeot_Traveller_Z0_2.0_Premium_Nera_Black_02.jpg") }, "50% 60%"),
  bay: photo("agadir-bay", 2733, 1950, "Agadir’s marina, port and long beach from the Agadir Oufella hill", { author: "Marco Riss", license: "CC BY-SA 3.0", source: commons("Agadir_Areal_view_cropped.jpg") }, "40% 60%"),
  baySunset: photo("agadir-bay-sunset", 2880, 2160, "Last light over Agadir’s bay and port", { author: "Anthere", license: "CC BY-SA 4.0", source: commons("Photos_by_Anthere_at_Wiki_Indaba_2023_13.jpg") }, "40% 55%"),
  argan: photo("argan-women", 1514, 1024, "Two women grinding argan nuts by hand on stone mills", { author: "Chrumps", license: "CC BY-SA 4.0", source: commons("Argane_oil_production.jpg") }),
  soukElHad: photo("souk-el-had", 1920, 1280, "Covered alley of stalls in Souk El Had, Agadir", { author: "Krzysztof Belczyński", license: "CC BY-SA 2.0", source: commons("Maroko_(25331494614).jpg") }),
  skala: photo("essaouira-skala", 2880, 1920, "Old cannons along the sea wall of the Skala in Essaouira", { author: "Patrick Nouhailler", license: "CC BY-SA 3.0", source: commons("16th_Century_Portguese_Cannons_-_panoramio_(4).jpg") }),
  goats: photo("argan-goats", 2880, 1913, "White goats standing in the branches of an argan tree", { author: "Elena Tatiana Chis", license: "CC BY-SA 4.0", source: commons("Goats_in_an_argan_tree_Morocco.jpg") }, "55% 45%"),
  goatClose: photo("argan-goat-close", 2880, 1920, "White goat on a branch of an argan tree", { author: "Elgaard", license: "CC BY-SA 4.0", source: commons("705ArganGoatSide.jpg") }, "45% 40%"),
  goatsField: photo("argan-goats-field", 1600, 1200, "Goats climbing an argan tree on a dry plain", { author: "Arnaud 25", license: "CC BY-SA 3.0", source: commons("Huile_d'argan_004.JPG") }),
  crocodile: photo("crocoparc-crocodile", 1920, 1080, "Nile crocodile with its jaws open at Crocoparc Agadir", { author: "Camping Aourir", license: "CC0", source: commons("Excursion_Crocoparc_Agadir_(33690186461).jpg") }, "65% 65%"),
  crocodiles: photo("crocoparc-group", 1920, 1080, "Crocodiles resting on the red earth of Crocoparc Agadir", { author: "Camping Aourir", license: "CC BY 2.0", source: commons("Excursion_Crocoparc_Agadir_(32976278274).jpg") }, "50% 70%"),
  lilies: photo("crocoparc-lilies", 1300, 975, "Pink water lilies in the gardens of Crocoparc Agadir", { author: "Veronik80000", license: "CC BY-SA 4.0", source: commons("Crocoparc-Agadir-botanique-nenuphars-min.JPG") }),
  marina: photo("agadir-marina", 2880, 1620, "Boats in front of the white buildings of Agadir Marina", { author: "karel291", license: "CC BY 3.0", source: commons("Secteur_Touristique,_Agadir_80000,_Morocco_-_panoramio_(18).jpg") }, "50% 45%"),
  marinaAbove: photo("agadir-marina-above", 2880, 1920, "Agadir Marina and the ocean seen from the hill", { author: "Sir James", license: "CC BY 3.0", source: commons("2010-12-14_Morocco_Agadir_marina.JPG") }, "60% 50%"),
  mosque: photo("agadir-mosque", 1920, 1279, "The Mohammed V mosque in Agadir and its tall minaret", { author: "Helmut Seger", license: "CC BY-SA 4.0", source: commons("Mohammed_V_Moschee_20111014_2.jpg") }, "62% 50%"),
  oufellaCamel: photo("agadir-oufella-camel", 2272, 1704, "Camel resting above the bay at Agadir Oufella", { author: "Daniel*D", license: "CC BY-SA 3.0", source: commons("Agadir_Kasbah_Dromadaire_0083.JPG") }, "60% 55%"),
  oufellaWalls: photo("agadir-oufella-walls", 1920, 2560, "Camel below the restored walls of Agadir Oufella", { author: "Abdeaitali", license: "CC BY-SA 4.0", source: commons("Camels_stand_after_renovation_-_Kasbah_of_Agadir_Oufella.jpg") }, "45% 75%"),
  majorelle: photo("marrakech-majorelle", 2880, 1920, "Blue villa and cacti in the Majorelle Garden, Marrakech", { author: "Werner100359", license: "CC BY-SA 4.0", source: commons("Jardin_Majorelle_(Marrakesch,_Marokko)_04.jpg") }, "55% 50%"),
  jemaa: photo("marrakech-jemaa-sunset", 2880, 2160, "Jemaa el-Fna square in Marrakech at sunset", { author: "Herokk", license: "CC BY-SA 4.0", source: commons("Jemaa_el-Fnaa_Marrakech_at_sunset.jpg") }, "42% 45%"),
  jemaaNight: photo("marrakech-jemaa-night", 1920, 1363, "Smoke above the food stalls of Jemaa el-Fna at night", { author: "R Prazeres", license: "CC BY-SA 4.0", source: commons("Djemaa_el-Fnaa_DSCF1864.jpg") }),
  marrakechSouk: photo("marrakech-souk", 1920, 1080, "Covered souk in Marrakech with its shops lit up", { author: "Max221B", license: "CC BY-SA 4.0", source: commons("Djemaa_el_Fna_Night_Market.jpg") }),
  benYoussef: photo("marrakech-ben-youssef", 1920, 1440, "Carved courtyard and pool of the Ben Youssef Madrasa", { author: "R Prazeres", license: "CC BY-SA 4.0", source: commons("Ben_Youssef_Madrasa_DSCF5986.jpg") }),
  juice: photo("marrakech-fruit", 2880, 1922, "Juice seller behind a wall of oranges and melons in Marrakech", { author: "Mustang Joe", license: "CC0", source: commons("Marrakech_souk_fruit_vendor.jpg") }, "40% 40%"),
  ceramics: photo("moroccan-ceramics", 1920, 2560, "Tagines and painted plates along a Moroccan medina lane", { author: "Ekaterina Kvelidze", license: "CC BY-SA 4.0", source: commons("Moroccan_ceramics_1.jpg") }, "50% 60%"),
  boatsClose: photo("taghazout-boats-close", 1920, 1440, "Blue fishing boats pulled up on the beach at Taghazout", { author: "Heather Cowper", license: "CC BY 2.0", source: commons("Fishing_Boats_in_Taghazout_(8628238001).jpg") }, "50% 70%"),
  surfboards: photo("taghazout-surfboards", 2880, 2160, "Surfboards for hire in a lane of Taghazout", { author: "瑞丽江的河水", license: "CC BY-SA 4.0", source: commons("Taghazout_alley_-_2026-02-02_07.jpg") }),
  taghazoutLane: photo("taghazout-lane", 2880, 2160, "Lane of shops in Taghazout village", { author: "瑞丽江的河水", license: "CC BY-SA 4.0", source: commons("Taghazout_alley_-_2026-02-02_02.jpg") }, "45% 50%"),
  surfers: photo("taghazout-surfers", 2880, 2160, "Surfers carrying their boards across the rocks at Taghazout", { author: "Heather Cowper", license: "CC BY 2.0", source: commons("Panorama_beach_at_Taghazout.jpg") }, "55% 55%"),
  surfLesson: photo("surf-lesson", 2880, 2160, "Beginners practising on their boards on the beach in Essaouira", { author: "Goldfinchshuffle", license: "CC BY-SA 4.0", source: commons("Surfing_lesson,_Essaouira,_Morocco.jpg") }, "50% 40%"),
  taroudantWalls: photo("taroudant-walls", 2880, 1920, "Ochre ramparts and palm trees in Taroudant", { author: "Holger Uwe Schmitt", license: "CC BY-SA 4.0", source: commons("%22Die_kleine_Schwester_von_Marrakesch%22._03.jpg") }, "30% 45%"),
  taroudantRamparts: photo("taroudant-ramparts", 2880, 1920, "Women walking along the ramparts of Taroudant", { author: "Holger Uwe Schmitt", license: "CC BY-SA 4.0", source: commons("%22Die_kleine_Schwester_von_Marrakesch%22._04.jpg") }, "40% 60%"),
  taroudantSouk: photo("taroudant-souk", 2880, 1878, "Carved arch and lit lane in the souk of Taroudant", { author: "Holger Uwe Schmitt", license: "CC BY-SA 4.0", source: commons("%22Die_kleine_Schwester_von_Marrakesch%22._13.jpg") }, "55% 50%"),
  grains: photo("taroudant-spices", 2880, 2033, "Trays of grain and spices in the souk of Taroudant", { author: "Holger Uwe Schmitt", license: "CC BY-SA 4.0", source: commons("%22Die_kleine_Schwester_von_Marrakesch%22._20.jpg") }),
  tiout: photo("tiout-oasis", 2880, 2160, "Palm grove below the kasbah of Tiout", { author: "Patrik Kunec", license: "CC BY-SA 4.0", source: commons("Tiout,_Morocco_-_The_Kasbah.jpg") }, "45% 50%"),
  tioutVillage: photo("tiout-village", 2880, 2160, "Village and palm oasis of Tiout seen from the kasbah", { author: "Patrik Kunec", license: "CC BY-SA 4.0", source: commons("Tiout,_Morocco_-_view_from_the_Restaurant_Kasbah.jpg") }, "55% 55%"),
  balloon: photo("balloon", 1280, 960, "Green and red hot air balloon in the Moroccan sky", { author: "Jane82", license: "CC BY-SA 3.0", source: commons("Ballooning_trip_Morocco.JPG") }, "44% 40%"),
  balloonPair: photo("balloon-pair", 1280, 960, "Two hot air balloons above a Moroccan plain", { author: "Jane82", license: "CC BY-SA 3.0", source: commons("Hot_air_balloon,_Morocco.JPG") }, "56% 45%"),
  balloonPlain: photo("balloon-plain", 1280, 960, "Hot air balloon far above the red earth near Marrakech", { author: "Imaneb82", license: "Public domain", source: commons("Ballon_Ciel_d'Afrique_%C3%A0_Marrakech.JPG") }, "32% 55%"),
  balloonSunrise: photo("balloon-sunrise", 2880, 2160, "Hot air balloon taking off in front of the rising sun near Marrakech", { author: "Imaneb82", license: "CC BY 3.0", source: commons("Ballooning_Marrakech.jpg") }, "34% 45%"),
  balloonGround: photo("balloon-ground", 960, 1280, "Hot air balloon leaving a stony plain near Marrakech", { author: "Jane82", license: "CC BY-SA 3.0", source: commons("Hot_air_balloon_ride_Marrakech_Morocco.JPG") }, "55% 30%"),
  flamingos: photo("massa-flamingos", 2880, 1920, "Flamingos wading in the Massa river", { author: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", source: commons("Flock_Greater_Flamingo_Wading_Souss_Massa_Oct25_A7CR_08257.jpg") }, "48% 60%"),
  flamingo: photo("massa-flamingo", 2880, 2880, "Flamingo feeding in the Massa river", { author: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", source: commons("Greater_Flamingo_Feeding_Oued_Massa_Oct25_A7CR_08274.jpg") }, "55% 45%"),
  massaDelta: photo("massa-delta", 2880, 1620, "Sand and ocean at the mouth of the Massa river", { author: "Timothy A. Gonsalves", license: "CC BY-SA 4.0", source: commons("Massa_Delta_Sidi_Ouassay_Morocco_Oct25_A7CR_08355.jpg") }, "60% 60%"),
  massaRiver: photo("massa-river", 2880, 1440, "The Massa river between its green banks", { author: "MAROUANEAITBENAYAD", license: "CC BY-SA 4.0", source: commons("Panoramic_view_of_the_MASSA_river.jpg") }),
  ibis: photo("bald-ibis", 2048, 1536, "Northern bald ibis on the coast of Morocco", { author: "William Stephens", license: "CC BY 4.0", source: commons("Geronticus_eremita_239291998.jpg") }, "40% 50%"),
  sandboard: photo("erg-chebbi-sandboard", 1920, 1277, "Sandboarder on the crest of a dune at Erg Chebbi, in the Moroccan Sahara", { author: "Andreine", license: "CC BY-SA 3.0", source: commons("Erg_Chebbi_02.JPG") }, "25% 60%"),
  tea: photo("desert-tea", 2880, 1920, "Tea being prepared by hand in a Moroccan desert tent", { author: "Houssain tork", license: "CC BY-SA 4.0", source: commons("Moroccan_tea_preparation_rituals_in_the_south_and_the_desert.jpg") }, "45% 45%"),
  tagine: photo("moroccan-tagine", 2880, 2160, "Vegetable tagine served in its clay dish in Morocco", { author: "Mike Peel", license: "CC BY-SA 4.0", source: commons("At_Ouka%C3%AFmeden_Observatory_2023_235.jpg") }, "50% 50%"),
  tamri: photo("tamri-dunes", 2880, 1620, "Sand above the Atlantic at Tamri, north of Taghazout", { author: "karel291", license: "CC BY 3.0", source: commons("Tamri,_Morocco_-_panoramio_(3).jpg") }, "82% 70%"),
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
  "timlaline-canyons": { cover: photos.tamri, stops: { "Timlaline dunes": ownPhotos.pair } },
  "paradise-valley": {
    cover: photos.pool,
    gallery: [photos.river, photos.road],
    stops: { "Argan cooperative": photos.argan, "Natural pools": photos.gorge, "Lunch at the auberge": photos.tagine, "Fresh juice": photos.juice },
  },
  "marrakech-day-trip": {
    cover: photos.jemaa,
    gallery: [photos.koutoubia, photos.ceramics, photos.lanterns],
    stops: { "Majorelle Garden": photos.majorelle, "Souks & lunch": photos.marrakechSouk, "Ben Youssef Madrasa": photos.benYoussef, "Jemaa el-Fna": photos.jemaaNight },
  },
  "essaouira-day-trip": {
    cover: photos.port,
    gallery: [photos.ramparts, photos.fort],
    stops: { "Coast road to Essaouira": photos.taghazout, "Medina & souks": photos.souk, "Skala ramparts": photos.skala, "Fishing port": photos.boats },
  },
  "agadir-city-tour": {
    cover: photos.bay,
    gallery: [photos.marinaAbove, photos.oufellaWalls],
    stops: { "Agadir Marina": photos.marina, "Agadir Oufella": photos.oufellaCamel, "Mohammed V mosque & argan": photos.mosque, "Souk El Had": photos.soukElHad },
  },
  "crocoparc-cable-car-goats": {
    cover: photos.crocodile,
    gallery: [photos.goats, photos.lilies],
    stops: { "Goats in the argan trees": photos.goatClose, Crocoparc: photos.crocodiles, "Agadir Oufella": photos.baySunset },
  },
  "sandboarding-camel-dinner": {
    cover: photos.camelShadows,
    gallery: [photos.dunes, photos.riders],
    stops: { Sandboarding: photos.sandboard, "Camel riding": photos.dunesSunset, "Tea time with the sunset": photos.tea, "Moroccan dinner": photos.tagine },
  },
  "timlaline-sunset": {
    cover: ownPhotos.pairFilm,
    sides: [ownPhotos.red, ownPhotos.teal],
    films: filmSets.coast,
    gallery: [ownPhotos.portrait, photos.camelShadows],
    stops: { "Arrival in the dunes": ownPhotos.crew, "Quad riding": ownPhotos.teal, "Camel riding": photos.dunesSunset, Sandboarding: photos.sandboard, "Tea time with the sunset": photos.tea },
  },
  // No free photo of Dolphin World exists: the seafront, until the business sends its own.
  "dolphin-world": { cover: photos.marinaAbove },
  "tree-climbing-goats": { cover: photos.goats, gallery: [photos.goatsField, photos.argan], stops: { "Goats in the argan trees": photos.goatClose } },
  // The view from the top: no free photo of the cabins exists.
  "agadir-cable-car": { cover: photos.baySunset, gallery: [photos.bay, photos.oufellaWalls], stops: { "Agadir Oufella": photos.oufellaCamel } },
  "taghazout-aghroud": { cover: photos.boatsClose, gallery: [photos.taghazout, photos.surfers], stops: { Taghazout: photos.taghazoutLane } },
  "taroudant-tiout": {
    cover: photos.taroudantWalls,
    gallery: [photos.grains, photos.tioutVillage],
    stops: { "Taroudant ramparts": photos.taroudantRamparts, "Taroudant souks": photos.taroudantSouk, "Tiout oasis": photos.tiout },
  },
  "souss-massa": { cover: photos.flamingo, gallery: [photos.ibis, photos.flamingos], stops: { "Massa estuary": photos.massaDelta, "Massa village": photos.massaRiver } },
  "hot-air-balloon": { cover: photos.balloonSunrise, gallery: [photos.balloonPlain, photos.balloonGround], stops: { "Tea and safety briefing": photos.balloon, "The flight": photos.balloonPair } },
  "quad-biking": {
    cover: ownPhotos.teal,
    sides: [ownPhotos.red, ownPhotos.pair],
    stops: { "Helmet on": ownPhotos.crew, "Into the dunes": ownPhotos.redFilm, "Stop at the top": ownPhotos.portrait },
  },
  "camel-riding": { cover: photos.camelBeach, films: filmSets.camels, gallery: [photos.camelShadows, photos.dunesSunset] },
  "horse-riding": { cover: photos.horses, films: filmSets.horses, gallery: [photos.greyHorses, photos.horseSand] },
  "surf-lessons": { cover: photos.surfboards, gallery: [photos.surfers, photos.surfLesson] },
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
export const isBuiltInPath = (path: string | null) => !path || path.startsWith("/images/");
const isBuiltIn = (image: ImageAsset | null) => isBuiltInPath(image?.src ?? null);

function withPhotos(e: Experience): Experience {
  const set = EXPERIENCE_PHOTOS[e.id];
  if (!set) return e;
  const image = isBuiltIn(e.image) ? set.cover : e.image;
  if (!e.details) return { ...e, image };
  const uploaded = e.details.gallery.filter((s) => !isBuiltIn(s.image));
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
