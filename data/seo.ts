import type { Locale } from "@/config/i18n";

/**
 * Title and description of each trip in the search results, by experience code.
 * They follow what people type ("quad agadir", "excursion paradise valley"),
 * where the title on the page can stay short. The price from the catalogue is
 * added at the end of the description.
 *
 * A trip added in the admin has no entry here: its page then uses its own
 * title and summary. Titles: 55 characters at most. Descriptions: 140.
 */
type Entry = Record<Locale, readonly [title: string, description: string]>;

export const TRIP_SEO: Record<string, Entry> = {
  "paradise-valley": {
    en: ["Paradise Valley Day Trip from Agadir", "Swim in the natural pools of Paradise Valley, visit an argan cooperative and have lunch in the valley. Pickup in Agadir or Taghazout."],
    fr: ["Excursion Paradise Valley depuis Agadir", "Baignade dans les piscines naturelles de la Vallée du Paradis, coopérative d’argan et déjeuner. Départ d’Agadir ou de Taghazout."],
    es: ["Excursión a Paradise Valley desde Agadir", "Báñate en las pozas naturales de Paradise Valley, visita una cooperativa de argán y come en el valle. Salida de Agadir o Taghazout."],
    ar: ["رحلة إلى وادي الجنة من أكادير", "سباحة في الأحواض الطبيعية بوادي الجنة (Paradise Valley)، وزيارة تعاونية للأركان، وغداء في الوادي. الانطلاق من أكادير أو تغازوت."],
  },
  "essaouira-day-trip": {
    en: ["Essaouira Day Trip from Agadir", "A full day in Essaouira: the medina, the Skala ramparts and the blue boats of the port. Private driver, pickup in Agadir or Taghazout."],
    fr: ["Excursion Essaouira depuis Agadir en une journée", "Une journée à Essaouira : la médina, les remparts de la Skala et les barques bleues du port. Chauffeur privé depuis Agadir ou Taghazout."],
    es: ["Excursión a Essaouira desde Agadir en un día", "Un día en Essaouira: la medina, las murallas de la Skala y las barcas azules del puerto. Conductor privado desde Agadir o Taghazout."],
    ar: ["رحلة إلى الصويرة من أكادير في يوم واحد", "يوم كامل في الصويرة: المدينة القديمة وأسوار السقالة وقوارب الميناء الزرقاء. سائق خاص من أكادير أو تغازوت."],
  },
  "agadir-city-tour": {
    en: ["Agadir City Tour: Souk El Had, Kasbah & Crocoparc", "See Agadir with a private driver: Crocoparc, the Souk El Had market and the view from the Agadir Oufella kasbah. Pickup at your hotel."],
    fr: ["Visite d’Agadir : Souk El Had, kasbah et Crocoparc", "Visitez Agadir avec un chauffeur privé : Crocoparc, le Souk El Had et la vue depuis la kasbah d’Agadir Oufella. Départ de votre hôtel."],
    es: ["Qué ver en Agadir: Souk El Had, kasbah y Crocoparc", "Visita Agadir con conductor privado: Crocoparc, el mercado Souk El Had y la vista desde la kasbah de Agadir Oufella. Recogida en tu hotel."],
    ar: ["جولة في أكادير: سوق الأحد وأكادير أوفلا وكروكوبارك", "زُر أشهر الأماكن السياحية في أكادير مع سائق خاص: كروكوبارك وسوق الأحد وقصبة أكادير أوفلا. الاصطحاب من الفندق."],
  },
  "timlaline-sunset": {
    en: ["Timlalin Dunes at Sunset: Quad, Camel & Sandboard", "An afternoon in the Timlalin dunes from Agadir: quad, camel ride, sandboarding and Moroccan tea at sunset. Pickup at your hotel."],
    fr: ["Dunes de Timlaline : quad, dromadaire et sandboard", "Un après-midi dans les dunes de Timlaline depuis Agadir : quad, dromadaire, sandboard et thé au coucher du soleil. Départ de l’hôtel."],
    es: ["Dunas de Timlaline: quad, camello y sandboard", "Una tarde en las dunas de Timlaline desde Agadir: quad, camello, sandboard y té marroquí al atardecer. Recogida en tu hotel."],
    ar: ["كثبان تيملالين عند الغروب: كواد وجمال", "بعد ظهر في كثبان تيملالين انطلاقًا من أكادير: كواد وركوب الجمال والتزلج على الرمال وشاي مغربي عند الغروب. الاصطحاب من الفندق."],
  },
  "quad-biking": {
    en: ["Quad Biking in Agadir: Dunes & Coastal Tracks", "Quad biking near Agadir with a guide: sand dunes, coastal tracks and a photo stop at the top. Helmet included."],
    fr: ["Quad à Agadir : dunes et pistes côtières", "Balade en quad près d’Agadir avec un guide : dunes de sable, pistes côtières et arrêt photo au sommet. Casque inclus."],
    es: ["Quad en Agadir: dunas y pistas junto al mar", "Paseo en quad cerca de Agadir con guía: dunas de arena, pistas costeras y parada para fotos en lo alto. Casco incluido."],
    ar: ["ركوب الكواد في أكادير: الكثبان والساحل", "جولة بالكواد قرب أكادير مع مرشد: كثبان رملية ومسالك ساحلية وتوقف لالتقاط الصور في الأعلى. الخوذة مشمولة."],
  },
  "camel-riding": {
    en: ["Camel Ride in Agadir: Beach & Sunset", "A camel ride along the Atlantic near Agadir as the sun goes down. An easy walk led by a guide, also for a first time."],
    fr: ["Balade à dos de chameau à Agadir au coucher du soleil", "Balade à dos de chameau (dromadaire) près d’Agadir, le long de l’Atlantique, au coucher du soleil. Une marche tranquille avec un guide."],
    es: ["Paseo en camello en Agadir al atardecer", "Paseo en camello junto al Atlántico, cerca de Agadir, mientras se pone el sol. Un recorrido tranquilo, siempre con guía."],
    ar: ["ركوب الجمال في أكادير عند الغروب", "جولة على ظهر الجمل على طول الأطلسي قرب أكادير مع غروب الشمس. مسيرة هادئة برفقة مرشد، مناسبة لأول تجربة."],
  },
  "horse-riding": {
    en: ["Horse Riding in Agadir on the Beach", "Horse riding on the wide Atlantic beaches of Agadir, for beginners and experienced riders. Walk, trot or canter along the water."],
    fr: ["Balade à cheval à Agadir sur la plage", "Balade à cheval sur les grandes plages d’Agadir, pour débutants et cavaliers confirmés. Au pas, au trot ou au galop, au bord de l’eau."],
    es: ["Paseo a caballo en Agadir por la playa", "Paseo a caballo por las grandes playas de Agadir, para principiantes y jinetes con experiencia. Al paso, al trote o al galope junto al agua."],
    ar: ["ركوب الخيل في أكادير على الشاطئ", "ركوب الخيل على شواطئ أكادير الواسعة، للمبتدئين وأصحاب الخبرة. سِر على مهل أو انطلق بمحاذاة الماء، مع مرشد."],
  },
  "surf-lessons": {
    en: ["Surf Lessons in Taghazout, Beginners Welcome", "Surf lessons in Taghazout, near Agadir: learn to paddle and stand up with an instructor. Board and wetsuit included."],
    fr: ["Cours de surf à Taghazout, débutants bienvenus", "Cours de surf à Taghazout, près d’Agadir : apprenez à ramer et à vous lever avec un moniteur. Planche et combinaison incluses."],
    es: ["Clases de surf en Taghazout para principiantes", "Clases de surf en Taghazout, cerca de Agadir: aprende a remar y a ponerte de pie con un instructor. Tabla y neopreno incluidos."],
    ar: ["دروس ركوب الأمواج في تغازوت للمبتدئين", "دروس ركوب الأمواج في تغازوت قرب أكادير: تعلم التجديف والوقوف على اللوح مع مدرب. اللوح وبدلة السباحة مشمولان."],
  },
  sandboarding: {
    en: ["Sandboarding in Agadir: Ride Down the Dunes", "Sandboarding in the dunes near Agadir and Taghazout: a few tips from the guide, then longer and faster runs. No experience needed."],
    fr: ["Sandboarding à Agadir : glisse dans les dunes", "Sandboard dans les dunes près d’Agadir et de Taghazout : quelques conseils du guide, puis des descentes plus longues. Sans expérience."],
    es: ["Sandboarding en Agadir: baja las dunas", "Sandboard en las dunas cerca de Agadir y Taghazout: unos consejos del guía y después bajadas más largas y rápidas. Sin experiencia previa."],
    ar: ["التزلج على الرمال في أكادير", "التزلج على الرمال في الكثبان قرب أكادير وتغازوت: نصائح بسيطة من المرشد ثم نزلات أطول وأسرع. لا حاجة إلى خبرة سابقة."],
  },
};
