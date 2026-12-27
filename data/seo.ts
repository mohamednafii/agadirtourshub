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
    en: ["Agadir City Tour: Marina, Kasbah & Souk El Had", "See Agadir in three hours with a private driver: the marina, the kasbah viewpoint, the Mohammed V mosque and Souk El Had. Hotel pickup."],
    fr: ["Visite d’Agadir : marina, kasbah et Souk El Had", "Visitez Agadir en trois heures avec un chauffeur privé : marina, vue depuis la kasbah, mosquée Mohammed V et Souk El Had. Départ de l’hôtel."],
    es: ["Qué ver en Agadir: marina, kasbah y Souk El Had", "Visita Agadir en tres horas con conductor privado: la marina, el mirador de la kasbah, la mezquita Mohammed V y el Souk El Had."],
    ar: ["جولة في أكادير: المارينا والقصبة وسوق الأحد", "زُر أكادير في ثلاث ساعات مع سائق خاص: المارينا وإطلالة القصبة ومسجد محمد الخامس وسوق الأحد. الاصطحاب من الفندق."],
  },
  "timlaline-sunset": {
    en: ["Timlalin Dunes at Sunset: Quad, Camel & Sandboard", "An afternoon in the Timlalin dunes from Agadir: quad, camel ride, sandboarding and Moroccan tea at sunset. Pickup at your hotel."],
    fr: ["Dunes de Timlaline : quad, dromadaire et sandboard", "Un après-midi dans les dunes de Timlaline depuis Agadir : quad, dromadaire, sandboard et thé au coucher du soleil. Départ de l’hôtel."],
    es: ["Dunas de Timlaline: quad, camello y sandboard", "Una tarde en las dunas de Timlaline desde Agadir: quad, camello, sandboard y té marroquí al atardecer. Recogida en tu hotel."],
    ar: ["كثبان تيملالين عند الغروب: كواد وجمال", "بعد ظهر في كثبان تيملالين انطلاقًا من أكادير: كواد وركوب الجمال والتزلج على الرمال وشاي مغربي عند الغروب. الاصطحاب من الفندق."],
  },
  "timlaline-canyons": {
    en: ["Timlalin Sand Dunes & Hidden Canyons from Agadir", "The Timlalin sand dunes above the Atlantic and the hidden canyons nearby, in half a day from Agadir or Taghazout. Hotel pickup included."],
    fr: ["Dunes de Timlaline et canyons cachés depuis Agadir", "Les dunes de Timlaline au-dessus de l’Atlantique et les canyons cachés, en une demi-journée depuis Agadir ou Taghazout. Départ de l’hôtel."],
    es: ["Dunas de Timlaline y cañones ocultos desde Agadir", "Las dunas de Timlaline sobre el Atlántico y los cañones ocultos, en medio día desde Agadir o Taghazout. Recogida en el hotel incluida."],
    ar: ["كثبان تيملالين والأخاديد الخفية من أكادير", "كثبان تيملالين المطلة على الأطلسي والأخاديد الخفية القريبة منها في نصف يوم من أكادير أو تغازوت. الاصطحاب من الفندق."],
  },
  "marrakech-day-trip": {
    en: ["Marrakech Day Trip from Agadir", "Marrakech in one day from Agadir: the Majorelle Garden, the souks, the Ben Youssef Madrasa and Jemaa el-Fna. Private driver, hotel pickup."],
    fr: ["Excursion Marrakech depuis Agadir en une journée", "Marrakech en une journée depuis Agadir : jardin Majorelle, souks, médersa Ben Youssef et place Jemaa el-Fna. Chauffeur privé, départ hôtel."],
    es: ["Excursión a Marrakech desde Agadir en un día", "Marrakech en un día desde Agadir: el jardín Majorelle, los zocos, la madraza Ben Youssef y la plaza Jemaa el-Fna. Conductor privado."],
    ar: ["رحلة إلى مراكش من أكادير في يوم واحد", "مراكش في يوم واحد من أكادير: حديقة ماجوريل والأسواق ومدرسة ابن يوسف وساحة جامع الفنا. سائق خاص والاصطحاب من الفندق."],
  },
  "crocoparc-cable-car-goats": {
    en: ["Crocoparc, Cable Car & Tree Goats in Agadir", "A family day in Agadir: goats in the argan trees, the crocodiles of Crocoparc and the cable car up to the kasbah. Hotel pickup included."],
    fr: ["Crocoparc, téléphérique et chèvres à Agadir", "Une journée en famille à Agadir : chèvres dans les arganiers, crocodiles de Crocoparc et téléphérique jusqu’à la kasbah. Départ de l’hôtel."],
    es: ["Crocoparc, teleférico y cabras en Agadir", "Un día en familia en Agadir: cabras en los arganes, los cocodrilos de Crocoparc y el teleférico a la kasbah. Recogida en el hotel incluida."],
    ar: ["كروكوبارك والتلفريك والماعز في أكادير", "يوم عائلي في أكادير: الماعز فوق أشجار الأركان وتماسيح كروكوبارك والتلفريك إلى القصبة. الاصطحاب من الفندق."],
  },
  "sandboarding-camel-dinner": {
    en: ["Sandboarding, Camel Ride & Dinner near Agadir", "An evening in the dunes near Agadir: sandboarding, a camel ride at sunset, mint tea and a Moroccan dinner. Hotel pickup included."],
    fr: ["Sandboard, dromadaire et dîner près d’Agadir", "Une soirée dans les dunes près d’Agadir : sandboard, balade à dromadaire au coucher du soleil, thé et dîner marocain. Départ de l’hôtel."],
    es: ["Sandboard, camello y cena cerca de Agadir", "Una tarde en las dunas cerca de Agadir: sandboard, paseo en camello al atardecer, té y cena marroquí. Recogida en el hotel incluida."],
    ar: ["تزلج على الرمال وجمال وعشاء قرب أكادير", "أمسية في الكثبان قرب أكادير: التزلج على الرمال وركوب الجمال عند الغروب والشاي وعشاء مغربي. الاصطحاب من الفندق."],
  },
  "dolphin-world": {
    en: ["Dolphin World Agadir: Tickets & Transfer", "The dolphin and sea lion show in Agadir, with your ticket and the ride from your hotel and back. We confirm the show time with you."],
    fr: ["Dolphin World Agadir : billets et transport", "Le spectacle de dauphins et d’otaries à Agadir, avec le billet et l’aller-retour depuis l’hôtel. Nous confirmons l’horaire avec vous."],
    es: ["Dolphin World Agadir: entradas y transporte", "El espectáculo de delfines y leones marinos en Agadir, con la entrada y el trayecto de ida y vuelta desde el hotel. Confirmamos el horario."],
    ar: ["دولفين وورلد أكادير: التذاكر والنقل", "عرض الدلافين وأسود البحر في أكادير مع التذكرة والنقل من الفندق ذهابًا وإيابًا. نؤكد لك موعد العرض مع الحجز."],
  },
  "tree-climbing-goats": {
    en: ["Tree-Climbing Goats near Agadir", "See the famous goats of Morocco standing in the argan trees, in two hours from Agadir or Taghazout. Hotel pickup and drop-off included."],
    fr: ["Chèvres dans les arganiers près d’Agadir", "Les célèbres chèvres du Maroc perchées dans les arganiers, en deux heures depuis Agadir ou Taghazout. Départ et retour à l’hôtel compris."],
    es: ["Cabras en los árboles cerca de Agadir", "Las famosas cabras de Marruecos subidas a los arganes, en dos horas desde Agadir o Taghazout. Recogida y regreso al hotel incluidos."],
    ar: ["الماعز فوق أشجار الأركان قرب أكادير", "شاهد ماعز المغرب الشهير واقفًا على أشجار الأركان في ساعتين من أكادير أو تغازوت. الاصطحاب من الفندق والعودة إليه."],
  },
  "agadir-cable-car": {
    en: ["Agadir Cable Car to the Kasbah, with Pickup", "Ride the Agadir cable car up to the Agadir Oufella kasbah and see the whole bay from above. Ticket and hotel pickup included."],
    fr: ["Téléphérique d’Agadir vers la kasbah", "Montez en téléphérique à la kasbah d’Agadir Oufella et voyez toute la baie d’en haut. Billet et départ de l’hôtel compris."],
    es: ["Teleférico de Agadir a la kasbah", "Sube en teleférico a la kasbah de Agadir Oufella y mira toda la bahía desde arriba. Billete y recogida en el hotel incluidos."],
    ar: ["تلفريك أكادير إلى القصبة", "اصعد بالتلفريك إلى قصبة أكادير أوفلا وشاهد الخليج كله من الأعلى. التذكرة والاصطحاب من الفندق ضمن السعر."],
  },
  "taghazout-aghroud": {
    en: ["Taghazout & Aghroud Half-Day Trip from Agadir", "The coast north of Agadir in one afternoon: the painted walls of Aghroud, the surf village of Taghazout and its skatepark. Hotel pickup."],
    fr: ["Excursion Taghazout et Aghroud depuis Agadir", "La côte au nord d’Agadir en un après-midi : les murs peints d’Aghroud, le village de surf de Taghazout et son skatepark. Départ de l’hôtel."],
    es: ["Excursión a Taghazout y Aghroud desde Agadir", "La costa al norte de Agadir en una tarde: los muros pintados de Aghroud, el pueblo surfero de Taghazout y su skatepark. Recogida en hotel."],
    ar: ["رحلة إلى تغازوت وأغروض من أكادير", "الساحل شمال أكادير في بعد ظهر واحد: جدران أغروض الملونة وقرية تغازوت لركوب الأمواج وساحة التزلج. الاصطحاب من الفندق."],
  },
  "taroudant-tiout": {
    en: ["Taroudant & Tiout Oasis Day Trip from Agadir", "A day from Agadir to Taroudant, the little Marrakech, and the palm oasis of Tiout. City walls, souks and a kasbah, with a private driver."],
    fr: ["Excursion Taroudant et Tiout depuis Agadir", "Une journée depuis Agadir à Taroudant, la petite Marrakech, et à l’oasis de Tiout : remparts, souks et kasbah, avec un chauffeur privé."],
    es: ["Excursión a Tarudant y Tiout desde Agadir", "Un día desde Agadir a Tarudant, la pequeña Marrakech, y al oasis de Tiout: murallas, zocos y kasbah, con conductor privado."],
    ar: ["رحلة إلى تارودانت وواحة تيوت من أكادير", "يوم من أكادير إلى تارودانت، مراكش الصغيرة، وواحة النخيل في تيوت: أسوار وأسواق وقصبة، مع سائق خاص."],
  },
  "souss-massa": {
    en: ["Souss-Massa National Park Tour from Agadir", "Half a day in Souss-Massa National Park, south of Agadir: the river mouth, the dunes, flamingos and the rare bald ibis. Private driver."],
    fr: ["Parc national de Souss-Massa depuis Agadir", "Une demi-journée dans le parc de Souss-Massa, au sud d’Agadir : embouchure du fleuve, dunes, flamants et ibis chauve. Chauffeur privé."],
    es: ["Parque Nacional de Souss-Massa desde Agadir", "Medio día en el parque de Souss-Massa, al sur de Agadir: la desembocadura del río, las dunas, flamencos e ibis eremita. Conductor privado."],
    ar: ["منتزه سوس ماسة الوطني من أكادير", "نصف يوم في منتزه سوس ماسة جنوب أكادير: مصب النهر والكثبان وطيور النحام وأبو منجل الأصلع النادر. سائق خاص."],
  },
  "hot-air-balloon": {
    en: ["Hot Air Balloon Ride near Agadir at Sunrise", "About an hour in a hot air balloon at sunrise, then a Moroccan breakfast on the ground. Pickup at your hotel in Agadir or Taghazout."],
    fr: ["Vol en montgolfière près d’Agadir à l’aube", "Environ une heure de vol en montgolfière au lever du soleil, puis un petit déjeuner marocain au sol. Départ de votre hôtel à Agadir."],
    es: ["Vuelo en globo cerca de Agadir al amanecer", "Cerca de una hora de vuelo en globo al amanecer y un desayuno marroquí en tierra. Recogida en tu hotel de Agadir o Taghazout."],
    ar: ["رحلة بالمنطاد قرب أكادير عند الشروق", "حوالي ساعة في المنطاد عند شروق الشمس ثم فطور مغربي على الأرض. الاصطحاب من فندقك في أكادير أو تغازوت."],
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
