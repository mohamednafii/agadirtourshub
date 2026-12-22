/**
 * Translations of the catalogue: trips, activities, places, photo
 * descriptions and FAQ. The key is the English text itself, wherever it comes
 * from (the admin database or /data), so the lists below work for both.
 *
 * A text changed in the admin no longer matches its key: the new text is then
 * shown as written, in every language, until its translation is added here.
 * `npm run check-translations` lists what is missing.
 *
 * Order of the languages: French, Spanish, Arabic.
 */
export const translationOrder = ["fr", "es", "ar"] as const;

type Row = readonly [fr: string, es: string, ar: string];

const places: Record<string, Row> = {
  Agadir: ["Agadir", "Agadir", "أكادير"],
  "Agadir & airport": ["Agadir et aéroport", "Agadir y aeropuerto", "أكادير والمطار"],
  "Taghazout Bay": ["Baie de Taghazout", "Bahía de Taghazout", "خليج تغازوت"],
  "Souss inland": ["Arrière-pays du Souss", "Interior del Souss", "داخل سوس"],
  "South coast": ["Côte sud", "Costa sur", "الساحل الجنوبي"],
  "Essaouira & Marrakech": ["Essaouira et Marrakech", "Essaouira y Marrakech", "الصويرة ومراكش"],

  "Agadir Al Massira Airport": ["Aéroport Agadir Al Massira", "Aeropuerto de Agadir Al Massira", "مطار أكادير المسيرة"],
  "Agadir Airport": ["Aéroport d’Agadir", "Aeropuerto de Agadir", "مطار أكادير"],
  "Agadir City": ["Agadir", "Agadir", "أكادير"],
  "Agadir city centre": ["Centre-ville d’Agadir", "Centro de Agadir", "وسط مدينة أكادير"],
  "Agadir Bay hotels / Founty": ["Hôtels de la baie d’Agadir / Founty", "Hoteles de la bahía de Agadir / Founty", "فنادق خليج أكادير / فونتي"],
  "Agadir Bay hotels": ["Hôtels de la baie d’Agadir", "Hoteles de la bahía de Agadir", "فنادق خليج أكادير"],
  "Hotel zone": ["Zone hôtelière", "Zona hotelera", "المنطقة الفندقية"],
  "Agadir Marina": ["Marina d’Agadir", "Marina de Agadir", "مارينا أكادير"],
  Inezgane: ["Inezgane", "Inezgane", "إنزكان"],
  Aourir: ["Aourir", "Aourir", "أورير"],
  "Banana Village": ["Banana Village", "Banana Village", "قرية الموز"],
  Tamraght: ["Tamraght", "Tamraght", "تمراغت"],
  Taghazout: ["Taghazout", "Taghazout", "تغازوت"],
  "Taghazout Bay resorts": ["Hôtels de Taghazout Bay", "Hoteles de Taghazout Bay", "منتجعات خليج تغازوت"],
  Imsouane: ["Imsouane", "Imsouane", "إمسوان"],
  "Paradise Valley": ["Vallée du Paradis", "Valle del Paraíso", "وادي الجنة"],
  "Atlas foothills": ["Contreforts de l’Atlas", "Estribaciones del Atlas", "سفوح الأطلس"],
  "Immouzzer Ida Outanane": ["Immouzzer Ida Outanane", "Immouzzer Ida Outanane", "إيموزار إداوتنان"],
  Taroudant: ["Taroudant", "Tarudant", "تارودانت"],
  Tiznit: ["Tiznit", "Tiznit", "تيزنيت"],
  Mirleft: ["Mirleft", "Mirleft", "ميرلفت"],
  "Sidi Ifni": ["Sidi Ifni", "Sidi Ifni", "سيدي إفني"],
  Essaouira: ["Essaouira", "Essaouira", "الصويرة"],
  Marrakech: ["Marrakech", "Marrakech", "مراكش"],
  "Marrakech city": ["Marrakech, ville", "Marrakech, ciudad", "مدينة مراكش"],
  "Medina & Guéliz": ["Médina et Guéliz", "Medina y Guéliz", "المدينة القديمة وجليز"],
  "Marrakech Menara Airport": ["Aéroport Marrakech Ménara", "Aeropuerto de Marrakech Menara", "مطار مراكش المنارة"],
  "Marrakech Airport": ["Aéroport de Marrakech", "Aeropuerto de Marrakech", "مطار مراكش"],
  "Timlaline dunes": ["Dunes de Timlaline", "Dunas de Timlaline", "كثبان تيملالين"],
  "Near Agadir": ["Près d’Agadir", "Cerca de Agadir", "قرب أكادير"],
  "Agadir coast": ["Côte d’Agadir", "Costa de Agadir", "ساحل أكادير"],
  "Dunes near Agadir": ["Dunes près d’Agadir", "Dunas cerca de Agadir", "كثبان قرب أكادير"],
};

const excursions: Record<string, Row> = {
  // Shared
  "Most popular": ["La plus demandée", "La más pedida", "الأكثر طلبًا"],
  "Pickup from Agadir & Taghazout": ["Départ d’Agadir et de Taghazout", "Recogida en Agadir y Taghazout", "الاصطحاب من أكادير وتغازوت"],
  "Pickup anywhere in Agadir": ["Départ de partout à Agadir", "Recogida en cualquier punto de Agadir", "الاصطحاب من أي مكان في أكادير"],
  "Hotel pickup and drop-off": ["Prise en charge et retour à l’hôtel", "Recogida y regreso al hotel", "الاصطحاب من الفندق والعودة إليه"],
  "Private air-conditioned vehicle": ["Véhicule privé climatisé", "Vehículo privado con aire acondicionado", "سيارة خاصة مكيفة"],
  "Driver for the day": ["Chauffeur pour la journée", "Conductor durante todo el día", "سائق طوال اليوم"],
  "Private vehicle and driver for your group": ["Véhicule privé et chauffeur pour votre groupe", "Vehículo privado con conductor para tu grupo", "سيارة خاصة وسائق لمجموعتك"],
  "Lunch and drinks": ["Déjeuner et boissons", "Comida y bebidas", "الغداء والمشروبات"],
  Tips: ["Pourboires", "Propinas", "الإكراميات"],
  "Photo stop": ["Arrêt photo", "Parada para fotos", "توقف لالتقاط الصور"],
  Sunset: ["Coucher du soleil", "Atardecer", "الغروب"],

  // Paradise Valley
  "Paradise Valley day trip": ["Journée à la Vallée du Paradis", "Un día en el Valle del Paraíso", "يوم في وادي الجنة"],
  "Palm-lined gorges and natural rock pools in the foothills of the High Atlas, with an argan cooperative visit and lunch at a local auberge.": [
    "Gorges bordées de palmiers et piscines naturelles au pied du Haut Atlas, avec visite d’une coopérative d’argan et déjeuner dans une auberge locale.",
    "Gargantas con palmeras y pozas naturales al pie del Alto Atlas, con visita a una cooperativa de argán y comida en un albergue local.",
    "أودية تحفها أشجار النخيل وأحواض مائية طبيعية عند سفوح الأطلس الكبير، مع زيارة تعاونية للأركان وغداء في نزل محلي.",
  ],
  "Leave the coast behind for the palm gorges of Paradise Valley, in the foothills of the High Atlas. Your private driver takes you up the valley road at your own pace.": [
    "Quittez la côte pour les gorges et les palmiers de la Vallée du Paradis, au pied du Haut Atlas. Votre chauffeur privé remonte la vallée à votre rythme.",
    "Deja atrás la costa y descubre las gargantas con palmeras del Valle del Paraíso, al pie del Alto Atlas. Tu conductor privado sube por el valle a tu ritmo.",
    "اترك الساحل خلفك واتجه نحو أودية النخيل في وادي الجنة، عند سفوح الأطلس الكبير. يصعد بك سائقك الخاص طريق الوادي على مهلك.",
  ],
  "On the way you stop at a women’s argan cooperative, then spend time at the natural rock pools before lunch at a local auberge.": [
    "En chemin, vous faites halte dans une coopérative féminine d’argan, puis vous profitez des piscines naturelles avant de déjeuner dans une auberge locale.",
    "Por el camino paras en una cooperativa femenina de argán; después disfrutas de las pozas naturales antes de comer en un albergue local.",
    "في الطريق تتوقف عند تعاونية نسائية للأركان، ثم تستمتع بالأحواض الطبيعية قبل الغداء في نزل محلي.",
  ],
  "Stop at an argan cooperative": ["Halte dans une coopérative d’argan", "Parada en una cooperativa de argán", "توقف في تعاونية للأركان"],
  "Swim and relax at the natural pools": ["Baignade et détente aux piscines naturelles", "Baño y descanso en las pozas naturales", "السباحة والاسترخاء في الأحواض الطبيعية"],
  "Lunch at a local restaurant-auberge": ["Déjeuner dans un restaurant-auberge local", "Comida en un restaurante-albergue local", "غداء في مطعم ونزل محلي"],
  "Fresh juice in the valley": ["Jus de fruits frais dans la vallée", "Zumo natural en el valle", "عصير طازج في الوادي"],
  "Argan cooperative": ["Coopérative d’argan", "Cooperativa de argán", "تعاونية الأركان"],
  "See how argan oil is made by hand, and taste amlou and argan products.": [
    "Découvrez la fabrication de l’huile d’argan à la main, et goûtez l’amlou et les produits de l’argan.",
    "Descubre cómo se hace a mano el aceite de argán y prueba el amlou y otros productos.",
    "شاهد كيف يُستخرج زيت الأركان يدويًا، وتذوق أملو ومنتجات الأركان.",
  ],
  "Natural pools": ["Piscines naturelles", "Pozas naturales", "الأحواض الطبيعية"],
  "Walk down to the turquoise rock pools between the palms. Time to swim or relax in the shade.": [
    "Descendez à pied vers les bassins turquoise entre les palmiers. Le temps de nager ou de se reposer à l’ombre.",
    "Baja a pie hasta las pozas turquesas entre las palmeras. Tiempo para nadar o descansar a la sombra.",
    "انزل سيرًا إلى الأحواض الفيروزية بين أشجار النخيل. وقت للسباحة أو الاسترخاء في الظل.",
  ],
  "Lunch at the auberge": ["Déjeuner à l’auberge", "Comida en el albergue", "الغداء في النزل"],
  "Moroccan lunch at a restaurant-auberge in the valley.": ["Déjeuner marocain dans un restaurant-auberge de la vallée.", "Comida marroquí en un restaurante-albergue del valle.", "غداء مغربي في مطعم ونزل داخل الوادي."],
  "Fresh juice": ["Jus de fruits frais", "Zumo natural", "عصير طازج"],
  "A fresh juice before the drive back to the coast.": ["Un jus frais avant de reprendre la route vers la côte.", "Un zumo natural antes de volver a la costa.", "عصير طازج قبل طريق العودة إلى الساحل."],
  "Purchases at the cooperative": ["Achats à la coopérative", "Compras en la cooperativa", "المشتريات من التعاونية"],
  "Bring swimwear, a towel and shoes you can walk on rocks with.": [
    "Prenez un maillot, une serviette et des chaussures pour marcher sur les rochers.",
    "Lleva bañador, toalla y calzado para caminar sobre las rocas.",
    "أحضر ملابس السباحة ومنشفة وحذاءً مناسبًا للمشي على الصخور.",
  ],
  "Water levels in the pools depend on the season.": ["Le niveau de l’eau dépend de la saison.", "El nivel del agua depende de la temporada.", "يختلف منسوب المياه في الأحواض حسب الموسم."],

  // Essaouira
  "Essaouira day trip": ["Journée à Essaouira", "Un día en Essaouira", "يوم في الصويرة"],
  "The whitewashed medina, ramparts and fishing port of Morocco’s Atlantic gem, with free time to explore.": [
    "La médina blanche, les remparts et le port de pêche de la perle atlantique du Maroc, avec du temps libre pour flâner.",
    "La medina blanca, las murallas y el puerto pesquero de la joya atlántica de Marruecos, con tiempo libre para pasear.",
    "المدينة القديمة البيضاء والأسوار وميناء الصيد في جوهرة المغرب الأطلسية، مع وقت حر للتجول.",
  ],
  "A full day on the Atlantic coast north of Agadir. Your private driver takes you along the coast road to Essaouira, a UNESCO-listed medina known for its ramparts, galleries and blue fishing boats.": [
    "Une journée entière sur la côte atlantique, au nord d’Agadir. Votre chauffeur privé vous emmène par la route côtière jusqu’à Essaouira, médina classée à l’UNESCO, connue pour ses remparts, ses galeries et ses barques bleues.",
    "Un día entero en la costa atlántica, al norte de Agadir. Tu conductor privado te lleva por la carretera de la costa hasta Essaouira, medina Patrimonio de la UNESCO conocida por sus murallas, sus galerías y sus barcas azules.",
    "يوم كامل على الساحل الأطلسي شمال أكادير. يأخذك سائقك الخاص عبر الطريق الساحلي إلى الصويرة، المدينة العتيقة المصنفة لدى اليونسكو والمعروفة بأسوارها ومعارضها الفنية وقواربها الزرقاء.",
  ],
  "Scenic coast road from Agadir": ["Belle route côtière depuis Agadir", "Carretera panorámica por la costa desde Agadir", "طريق ساحلي خلاب من أكادير"],
  "Free time in the medina and souks": ["Temps libre dans la médina et les souks", "Tiempo libre en la medina y los zocos", "وقت حر في المدينة القديمة والأسواق"],
  "The Skala ramparts and their sea views": ["Les remparts de la Skala et leur vue sur la mer", "Las murallas de la Skala y sus vistas al mar", "أسوار السقالة وإطلالتها على البحر"],
  "The fishing port and its blue boats": ["Le port de pêche et ses barques bleues", "El puerto pesquero y sus barcas azules", "ميناء الصيد وقواربه الزرقاء"],
  "Coast road to Essaouira": ["La route côtière vers Essaouira", "La carretera de la costa hasta Essaouira", "الطريق الساحلي إلى الصويرة"],
  "Drive north along the Atlantic coast, with photo stops on the way.": ["Cap au nord le long de l’Atlantique, avec des arrêts photo en chemin.", "Rumbo al norte junto al Atlántico, con paradas para fotos.", "نتجه شمالاً على طول الأطلسي مع توقفات لالتقاط الصور."],
  "Medina & souks": ["Médina et souks", "Medina y zocos", "المدينة القديمة والأسواق"],
  "Wander the whitewashed lanes, craft shops and spice stalls.": ["Flânez entre ruelles blanches, artisans et étals d’épices.", "Pasea entre callejuelas blancas, tiendas de artesanía y puestos de especias.", "تجول بين الأزقة البيضاء ومحلات الصناعة التقليدية وأكشاك التوابل."],
  "Skala ramparts": ["Les remparts de la Skala", "Las murallas de la Skala", "أسوار السقالة"],
  "Walk the old sea walls and their cannons above the ocean.": ["Marchez sur les vieux remparts et leurs canons, face à l’océan.", "Camina por las antiguas murallas y sus cañones, frente al océano.", "امشِ فوق الأسوار القديمة ومدافعها المطلة على المحيط."],
  "Fishing port": ["Le port de pêche", "El puerto pesquero", "ميناء الصيد"],
  "See the blue boats and the day’s catch. Lunch wherever you like.": ["Les barques bleues, la pêche du jour. Déjeunez où vous voulez.", "Las barcas azules y la pesca del día. Come donde más te guste.", "شاهد القوارب الزرقاء وصيد اليوم. وتناول الغداء حيث تشاء."],
  "Guided tour of the medina": ["Visite guidée de la médina", "Visita guiada de la medina", "جولة مع مرشد في المدينة القديمة"],

  // Agadir city tour
  "Agadir city tour": ["Agadir en une journée", "Agadir en un día", "جولة في مدينة أكادير"],
  "Crocoparc, the Souk El Had market and the Agadir Oufella kasbah with its view over the bay, with a private driver.": [
    "Crocoparc, le Souk El Had et la kasbah d’Agadir Oufella avec sa vue sur la baie, avec chauffeur privé.",
    "Crocoparc, el Souk El Had y la kasbah de Agadir Oufella con sus vistas a la bahía, con conductor privado.",
    "كروكوبارك وسوق الأحد وقصبة أكادير أوفلا بإطلالتها على الخليج، مع سائق خاص.",
  ],
  "Discover Agadir’s highlights in one relaxed day, with your own driver from your hotel door.": [
    "Découvrez l’essentiel d’Agadir en une journée tranquille, avec votre propre chauffeur depuis la porte de l’hôtel.",
    "Descubre lo mejor de Agadir en un día tranquilo, con tu propio conductor desde la puerta del hotel.",
    "اكتشف أبرز معالم أكادير في يوم هادئ، مع سائقك الخاص من باب فندقك.",
  ],
  "Start among the crocodiles and gardens of Crocoparc, shop at the huge Souk El Had, then finish on the Agadir Oufella hill for the best view over the bay.": [
    "Commencez parmi les crocodiles et les jardins de Crocoparc, faites vos achats à l’immense Souk El Had, puis terminez sur la colline d’Agadir Oufella, face à la plus belle vue sur la baie.",
    "Empieza entre los cocodrilos y jardines de Crocoparc, compra en el enorme Souk El Had y termina en la colina de Agadir Oufella, con la mejor vista de la bahía.",
    "ابدأ بين تماسيح وحدائق كروكوبارك، وتسوق في سوق الأحد الكبير، ثم اختم يومك على تلة أكادير أوفلا بأجمل إطلالة على الخليج.",
  ],
  "Visit Crocoparc": ["Visite de Crocoparc", "Visita a Crocoparc", "زيارة كروكوبارك"],
  "Explore the Souk El Had market": ["Découverte du Souk El Had", "Paseo por el Souk El Had", "استكشاف سوق الأحد"],
  "Stop at Delphine Place": ["Arrêt à Delphine Place", "Parada en Delphine Place", "توقف في ساحة دلفين"],
  "Panoramic view from the Agadir Oufella kasbah": ["Vue panoramique depuis la kasbah d’Agadir Oufella", "Vista panorámica desde la kasbah de Agadir Oufella", "إطلالة بانورامية من قصبة أكادير أوفلا"],
  "Lunch break wherever you want": ["Pause déjeuner où vous voulez", "Pausa para comer donde quieras", "استراحة غداء حيث تشاء"],
  Crocoparc: ["Crocoparc", "Crocoparc", "كروكوبارك"],
  "Botanical gardens and more than 300 Nile crocodiles.": ["Des jardins botaniques et plus de 300 crocodiles du Nil.", "Jardines botánicos y más de 300 cocodrilos del Nilo.", "حدائق نباتية وأكثر من 300 تمساح نيلي."],
  "Souk El Had": ["Souk El Had", "Souk El Had", "سوق الأحد"],
  "Agadir’s great market: spices, argan, crafts, fruit and more.": ["Le grand marché d’Agadir : épices, argan, artisanat, fruits et bien plus.", "El gran mercado de Agadir: especias, argán, artesanía, fruta y mucho más.", "سوق أكادير الكبير: توابل وأركان وصناعة تقليدية وفواكه وغيرها."],
  "Delphine Place": ["Delphine Place", "Delphine Place", "ساحة دلفين"],
  "Agadir Oufella": ["Agadir Oufella", "Agadir Oufella", "أكادير أوفلا"],
  "The kasbah hill above the city, with a panoramic view over the bay and the port.": [
    "La colline de la kasbah, au-dessus de la ville, avec vue panoramique sur la baie et le port.",
    "La colina de la kasbah, sobre la ciudad, con vistas panorámicas de la bahía y el puerto.",
    "تلة القصبة فوق المدينة، بإطلالة بانورامية على الخليج والميناء.",
  ],
  "Entrance fees (Crocoparc)": ["Billets d’entrée (Crocoparc)", "Entradas (Crocoparc)", "تذاكر الدخول (كروكوبارك)"],
  "The lunch break is flexible: tell your driver where you would like to eat.": [
    "La pause déjeuner est libre : dites à votre chauffeur où vous voulez manger.",
    "La pausa para comer es flexible: dile a tu conductor dónde te apetece.",
    "استراحة الغداء مرنة: أخبر سائقك أين تود أن تأكل.",
  ],

  // Timlaline
  "Timlaline dunes at sunset": ["Dunes de Timlaline au coucher du soleil", "Dunas de Timlaline al atardecer", "كثبان تيملالين عند الغروب"],
  "An afternoon in the golden dunes: quad, camel ride and sandboarding, then Moroccan tea as the sun goes down.": [
    "Un après-midi dans les dunes dorées : quad, balade à dromadaire et sandboard, puis thé marocain au coucher du soleil.",
    "Una tarde en las dunas doradas: quad, paseo en camello y sandboard, y té marroquí mientras se pone el sol.",
    "بعد ظهر في الكثبان الذهبية: كواد وركوب الجمال والتزلج على الرمال، ثم شاي مغربي مع غروب الشمس.",
  ],
  "Swap the beach for the dunes. In the afternoon your driver takes you to the golden sand of Timlaline for an outdoor half-day that ends with the sunset.": [
    "Échangez la plage contre les dunes. L’après-midi, votre chauffeur vous emmène sur le sable doré de Timlaline pour une demi-journée en plein air qui se termine au coucher du soleil.",
    "Cambia la playa por las dunas. Por la tarde, tu conductor te lleva a la arena dorada de Timlaline para medio día al aire libre que termina con el atardecer.",
    "استبدل الشاطئ بالكثبان. بعد الظهر يأخذك سائقك إلى رمال تيملالين الذهبية لنصف يوم في الهواء الطلق ينتهي مع الغروب.",
  ],
  "Quad riding": ["Quad", "Quad", "ركوب الكواد"],
  "Camel riding": ["Balade à dromadaire", "Paseo en camello", "ركوب الجمال"],
  "Moroccan tea with the sunset": ["Thé marocain au coucher du soleil", "Té marroquí al atardecer", "شاي مغربي مع الغروب"],
  "Moroccan tea": ["Thé marocain", "Té marroquí", "شاي مغربي"],
  "Departure around 3:00 pm, back after sunset": ["Départ vers 15 h, retour après le coucher du soleil", "Salida sobre las 15:00, regreso tras el atardecer", "الانطلاق حوالي الساعة 15:00 والعودة بعد الغروب"],
  "Arrival in the dunes": ["Arrivée dans les dunes", "Llegada a las dunas", "الوصول إلى الكثبان"],
  "≈ 3:00 pm": ["≈ 15 h", "≈ 15:00", "حوالي 15:00"],
  "Ride across the dunes and sandy tracks.": ["En quad sur les dunes et les pistes de sable.", "En quad por las dunas y las pistas de arena.", "انطلق بالكواد عبر الكثبان والمسالك الرملية."],
  "A slow ride through the dunes.": ["Une balade lente à travers les dunes.", "Un paseo tranquilo entre las dunas.", "جولة هادئة بين الكثبان."],
  "Slide down the soft dunes — no experience needed.": ["Glissez sur le sable fin des dunes, sans aucune expérience.", "Deslízate por la arena suave, sin experiencia previa.", "انزلق على الكثبان الناعمة، دون أي خبرة سابقة."],
  "Tea time with the sunset": ["Le thé au coucher du soleil", "Té al atardecer", "الشاي مع الغروب"],
  "Moroccan mint tea while the sun goes down over the dunes.": ["Un thé à la menthe pendant que le soleil descend sur les dunes.", "Té a la menta mientras el sol se pone sobre las dunas.", "شاي بالنعناع بينما تغرب الشمس فوق الكثبان."],
  "Wear closed shoes and bring sunglasses.": ["Portez des chaussures fermées et prenez des lunettes de soleil.", "Usa calzado cerrado y lleva gafas de sol.", "ارتدِ حذاءً مغلقًا وأحضر نظارات شمسية."],
  "Bring a light jacket: it gets cooler after sunset.": ["Prenez une veste légère : il fait plus frais après le coucher du soleil.", "Lleva una chaqueta ligera: refresca después del atardecer.", "أحضر سترة خفيفة: يبرد الجو بعد الغروب."],
};

const activities: Record<string, Row> = {
  "We agree on the pickup or meeting point with you when we confirm.": [
    "Nous fixons ensemble le lieu de rendez-vous au moment de la confirmation.",
    "Acordamos contigo el punto de recogida o encuentro al confirmar.",
    "نتفق معك على مكان الاصطحاب أو اللقاء عند التأكيد.",
  ],
  Guide: ["Guide", "Guía", "مرشد"],
  Helmet: ["Casque", "Casco", "خوذة"],
  Sandboarding: ["Sandboard", "Sandboard", "التزلج على الرمال"],

  // Quad
  "Quad biking in the dunes": ["Quad dans les dunes", "Quad en las dunas", "الكواد في الكثبان"],
  "Ride across sand dunes and coastal tracks with an experienced guide.": ["Dunes de sable et pistes côtières en quad, avec un guide expérimenté.", "Dunas y pistas de la costa en quad, con un guía experimentado.", "كثبان رملية ومسالك ساحلية بالكواد مع مرشد خبير."],
  "Two hours of sand, wind and open space. You follow your guide out of town and into the dunes, at a pace that suits the group.": [
    "Deux heures de sable, de vent et de grands espaces. Vous suivez votre guide hors de la ville et dans les dunes, au rythme du groupe.",
    "Dos horas de arena, viento y espacio abierto. Sigues a tu guía fuera de la ciudad y entre las dunas, al ritmo del grupo.",
    "ساعتان من الرمال والريح والفضاء المفتوح. تتبع مرشدك خارج المدينة وبين الكثبان بوتيرة تناسب المجموعة.",
  ],
  "Helmet on": ["On met le casque", "Casco puesto", "ارتداء الخوذة"],
  "Your guide shows you the controls, then you try them on flat ground.": ["Votre guide vous montre les commandes, puis vous essayez sur terrain plat.", "Tu guía te enseña los mandos y los pruebas en terreno llano.", "يشرح لك المرشد طريقة القيادة ثم تجربها على أرض مستوية."],
  "Into the dunes": ["Dans les dunes", "Hacia las dunas", "إلى قلب الكثبان"],
  "Follow the guide along sandy tracks and over the first ridges.": ["Suivez le guide sur les pistes de sable et les premières crêtes.", "Sigue al guía por pistas de arena y las primeras crestas.", "اتبع المرشد عبر المسالك الرملية وفوق أولى القمم."],
  "Stop at the top": ["Pause au sommet", "Parada en lo alto", "توقف في الأعلى"],
  "Engines off, view on. Time for photos.": ["On coupe les moteurs et on profite de la vue. C’est l’heure des photos.", "Motores apagados y a disfrutar de la vista. Momento de hacer fotos.", "أطفئ المحرك واستمتع بالمنظر. حان وقت الصور."],
  "The ride back": ["Le retour", "El regreso", "طريق العودة"],
  "Coastal tracks, back to where you started.": ["Par les pistes côtières, jusqu’au point de départ.", "Por las pistas de la costa, hasta el punto de partida.", "عبر المسالك الساحلية حتى نقطة الانطلاق."],
  "Quad bike": ["Quad", "Quad", "دراجة كواد"],

  // Camel
  "Camel ride at sunset": ["Dromadaire au coucher du soleil", "Camello al atardecer", "ركوب الجمال عند الغروب"],
  "A slow, scenic camel trek along the coast as the sun goes down.": ["Une balade lente à dromadaire le long de la côte, pendant que le soleil se couche.", "Un paseo tranquilo en camello junto a la costa mientras se pone el sol.", "جولة هادئة على ظهر الجمال على طول الساحل بينما تغرب الشمس."],
  "The slowest way to see the coast, and the best one. An hour in the saddle while the light turns gold.": [
    "La façon la plus lente de voir la côte, et la plus belle. Une heure en selle pendant que la lumière devient dorée.",
    "La forma más lenta de ver la costa, y la mejor. Una hora en la silla mientras la luz se vuelve dorada.",
    "أبطأ طريقة لرؤية الساحل وأجملها. ساعة على السرج بينما يتحول الضوء إلى ذهبي.",
  ],
  "Meet your camel": ["Rencontre avec votre dromadaire", "Conoce a tu camello", "تعرّف على جملك"],
  "Your guide helps you up. Hold on when it stands.": ["Votre guide vous aide à monter. Tenez-vous bien quand il se lève.", "Tu guía te ayuda a subir. Agárrate cuando se levante.", "يساعدك المرشد على الركوب. تمسك جيدًا حين ينهض."],
  "Along the shore": ["Le long du rivage", "Junto a la orilla", "على طول الشاطئ"],
  "An easy walk in single file, led by the guide.": ["Une marche tranquille en file, menée par le guide.", "Un paseo fácil en fila, con el guía delante.", "مسيرة سهلة في صف واحد يقودها المرشد."],
  "Stop to watch the sun go down over the Atlantic.": ["On s’arrête pour regarder le soleil descendre sur l’Atlantique.", "Una parada para ver cómo el sol se pone en el Atlántico.", "نتوقف لمشاهدة الشمس وهي تغرب فوق الأطلسي."],
  "Camel ride": ["Balade à dromadaire", "Paseo en camello", "جولة على ظهر الجمل"],
  "Long trousers are more comfortable in the saddle.": ["Un pantalon long est plus confortable en selle.", "Con pantalón largo se va más cómodo en la silla.", "السروال الطويل أكثر راحة على السرج."],
  "The start time follows the sunset.": ["L’heure de départ suit le coucher du soleil.", "La hora de salida depende del atardecer.", "يتغير موعد الانطلاق حسب وقت الغروب."],

  // Horse
  "Horse riding on the beach": ["Balade à cheval sur la plage", "A caballo por la playa", "ركوب الخيل على الشاطئ"],
  "Canter along wide Atlantic beaches, suitable for beginners and experienced riders.": ["Au galop sur les grandes plages de l’Atlantique, pour débutants et cavaliers confirmés.", "Al galope por las amplias playas del Atlántico, para principiantes y jinetes con experiencia.", "على صهوة الخيل فوق شواطئ الأطلسي الواسعة، للمبتدئين والفرسان المتمرسين."],
  "Wide Atlantic beach, wet sand, a horse that knows the way. Good for a first ride, better if you like to canter.": [
    "Une grande plage atlantique, du sable mouillé, un cheval qui connaît le chemin. Bien pour une première fois, encore mieux si vous aimez galoper.",
    "Una gran playa atlántica, arena mojada y un caballo que conoce el camino. Bien para una primera vez, mejor si te gusta galopar.",
    "شاطئ أطلسي واسع ورمل مبلل وحصان يعرف الطريق. تجربة جيدة للمرة الأولى، وأجمل إن كنت تحب العدو.",
  ],
  "Meet your horse": ["Rencontre avec votre cheval", "Conoce a tu caballo", "تعرّف على حصانك"],
  "We match you with a horse that suits your level.": ["Nous choisissons un cheval adapté à votre niveau.", "Elegimos un caballo adecuado a tu nivel.", "نختار لك حصانًا يناسب مستواك."],
  "Down to the beach": ["Vers la plage", "Hacia la playa", "إلى الشاطئ"],
  "Start at a walk, with your guide alongside.": ["Départ au pas, votre guide à vos côtés.", "Empiezas al paso, con tu guía al lado.", "تبدأ بالمشي وإلى جانبك المرشد."],
  "Along the water": ["Au bord de l’eau", "Junto al agua", "بمحاذاة الماء"],
  "Trot or canter if you are comfortable. Stay at a walk if you prefer.": ["Trot ou galop si vous êtes à l’aise. Au pas si vous préférez.", "Al trote o al galope si te sientes cómodo. Al paso si lo prefieres.", "خبب أو عدو إن كنت مرتاحًا، أو مشيًا إن كنت تفضل ذلك."],
  "Horse and tack": ["Cheval et équipement", "Caballo y equipo", "الحصان والعدة"],
  "Wear long trousers and closed shoes.": ["Portez un pantalon long et des chaussures fermées.", "Lleva pantalón largo y calzado cerrado.", "ارتدِ سروالاً طويلاً وحذاءً مغلقًا."],
  "Tell us your riding level when you book.": ["Indiquez-nous votre niveau en réservant.", "Dinos tu nivel al reservar.", "أخبرنا بمستواك عند الحجز."],

  // Surf
  "Surf lesson": ["Cours de surf", "Clase de surf", "درس ركمجة"],
  "Learn to surf on one of Morocco’s best-known surf coasts, with equipment provided.": ["Apprenez à surfer sur l’une des côtes les plus réputées du Maroc, matériel fourni.", "Aprende a surfear en una de las costas más famosas de Marruecos, con material incluido.", "تعلم الركمجة على أحد أشهر سواحل المغرب، مع توفير المعدات."],
  "Taghazout is where Morocco surfs. In two hours you go from lying on the sand to standing on your first wave.": [
    "C’est à Taghazout que le Maroc surfe. En deux heures, vous passez du sable à votre première vague debout.",
    "Taghazout es donde Marruecos surfea. En dos horas pasas de la arena a ponerte de pie en tu primera ola.",
    "تغازوت هي عاصمة الركمجة في المغرب. خلال ساعتين تنتقل من الرمل إلى الوقوف على موجتك الأولى.",
  ],
  "Board and wetsuit": ["Planche et combinaison", "Tabla y neopreno", "اللوح وبدلة السباحة"],
  "Your instructor picks the right size for you.": ["Votre moniteur choisit la bonne taille pour vous.", "Tu instructor elige la talla adecuada.", "يختار لك المدرب المقاس المناسب."],
  "On the sand": ["Sur le sable", "En la arena", "على الرمل"],
  "Warm up, then learn to paddle and stand up.": ["Échauffement, puis vous apprenez à ramer et à vous lever.", "Calentamiento, y después aprendes a remar y a ponerte de pie.", "إحماء، ثم تتعلم التجديف والوقوف."],
  "In the water": ["Dans l’eau", "En el agua", "في الماء"],
  "Your first waves, with the instructor next to you.": ["Vos premières vagues, avec le moniteur à côté de vous.", "Tus primeras olas, con el instructor a tu lado.", "أولى موجاتك والمدرب بجانبك."],
  "Your turn": ["À vous de jouer", "Tu turno", "حان دورك"],
  "Practise on your own until the end of the lesson.": ["Vous pratiquez seul jusqu’à la fin du cours.", "Practicas por tu cuenta hasta el final de la clase.", "تتدرب بمفردك حتى نهاية الدرس."],
  "Bring swimwear and a towel.": ["Prenez un maillot et une serviette.", "Lleva bañador y toalla.", "أحضر ملابس السباحة ومنشفة."],
  "You need to be able to swim.": ["Il faut savoir nager.", "Hay que saber nadar.", "يجب أن تجيد السباحة."],
  "The beach depends on the waves of the day.": ["La plage dépend des vagues du jour.", "La playa depende de las olas del día.", "يُختار الشاطئ حسب أمواج اليوم."],

  // Sandboard
  "Carve down soft dunes on a sandboard — no previous experience needed.": ["Descendez les dunes sur une planche, sans aucune expérience.", "Baja las dunas sobre una tabla, sin experiencia previa.", "انزل الكثبان الناعمة على لوح، دون خبرة سابقة."],
  "Snowboarding without the snow. Climb a dune, point the board down, repeat until you have sand everywhere.": [
    "Du snowboard sans la neige. Montez une dune, pointez la planche vers le bas, recommencez jusqu’à avoir du sable partout.",
    "Snowboard sin nieve. Sube una duna, apunta la tabla hacia abajo y repite hasta tener arena por todas partes.",
    "تزلج بلا ثلج. اصعد الكثيب، وجّه اللوح نحو الأسفل، وأعد الكرّة حتى يغطيك الرمل.",
  ],
  "Pick a dune": ["Choisir sa dune", "Elige una duna", "اختر كثيبك"],
  "Start small, with a few tips on how to stand and turn.": ["On commence petit, avec quelques conseils pour tenir debout et tourner.", "Se empieza por una pequeña, con consejos para mantenerse de pie y girar.", "نبدأ بكثيب صغير مع نصائح للوقوف والانعطاف."],
  "First runs": ["Premières descentes", "Primeras bajadas", "النزلات الأولى"],
  "Standing or sitting, whichever feels right.": ["Debout ou assis, comme vous voulez.", "De pie o sentado, como prefieras.", "واقفًا أو جالسًا، كما تشاء."],
  "Go higher": ["Plus haut", "Más arriba", "إلى الأعلى"],
  "Climb further up for longer, faster runs.": ["On monte plus haut pour des descentes plus longues et plus rapides.", "Más altura para bajadas más largas y rápidas.", "اصعد أكثر لنزلات أطول وأسرع."],
  Sandboard: ["Planche de sandboard", "Tabla de sandboard", "لوح التزلج على الرمال"],
  "No experience needed.": ["Aucune expérience nécessaire.", "No hace falta experiencia.", "لا حاجة إلى خبرة سابقة."],
  "Wear light clothes and bring sunglasses.": ["Portez des vêtements légers et prenez des lunettes de soleil.", "Lleva ropa ligera y gafas de sol.", "ارتدِ ملابس خفيفة وأحضر نظارات شمسية."],
};

/** Read by screen readers and search engines. */
const photoDescriptions: Record<string, Row> = {
  "Travellers on camels crossing a windswept plain in Morocco, mountains fading into the dust": ["Voyageurs à dromadaire traversant une plaine balayée par le vent au Maroc, montagnes perdues dans la poussière", "Viajeros en camello cruzando una llanura ventosa en Marruecos, con montañas entre el polvo", "مسافرون على ظهور الجمال يعبرون سهلاً تعصف به الرياح في المغرب والجبال تتلاشى في الغبار"],
  "Turquoise pool below the red cliffs of Paradise Valley": ["Bassin turquoise au pied des falaises rouges de la Vallée du Paradis", "Poza turquesa bajo los acantilados rojos del Valle del Paraíso", "حوض فيروزي أسفل المنحدرات الحمراء في وادي الجنة"],
  "Green water winding between white rocks and cliffs in Paradise Valley": ["Eau verte entre les rochers blancs et les falaises de la Vallée du Paradis", "Agua verde entre rocas blancas y acantilados en el Valle del Paraíso", "مياه خضراء تنساب بين الصخور البيضاء والمنحدرات في وادي الجنة"],
  "River bed and wooded slopes in Paradise Valley": ["Lit de rivière et versants boisés de la Vallée du Paradis", "Lecho del río y laderas arboladas en el Valle del Paraíso", "مجرى النهر والسفوح المشجرة في وادي الجنة"],
  "Blue fishing boats below the fortress in Essaouira’s port": ["Barques bleues au pied de la forteresse, dans le port d’Essaouira", "Barcas azules bajo la fortaleza en el puerto de Essaouira", "قوارب صيد زرقاء أسفل الحصن في ميناء الصويرة"],
  "Rows of blue wooden fishing boats in Essaouira": ["Rangées de barques bleues en bois à Essaouira", "Filas de barcas azules de madera en Essaouira", "صفوف من قوارب الصيد الخشبية الزرقاء في الصويرة"],
  "A single blue boat in front of Essaouira’s sea fort": ["Une barque bleue devant le fort d’Essaouira", "Una barca azul frente al fuerte de Essaouira", "قارب أزرق وحيد أمام حصن الصويرة البحري"],
  "Lane of lantern and ironwork stalls in Essaouira’s medina": ["Ruelle de lanternes et de ferronnerie dans la médina d’Essaouira", "Callejuela con faroles y forja en la medina de Essaouira", "زقاق لمحلات الفوانيس والحدادة في مدينة الصويرة القديمة"],
  "Whitewashed houses behind the stone ramparts of Essaouira": ["Maisons blanches derrière les remparts d’Essaouira", "Casas blancas tras las murallas de Essaouira", "منازل بيضاء خلف أسوار الصويرة الحجرية"],
  "Blue boats on the beach below Taghazout village": ["Barques bleues sur la plage de Taghazout", "Barcas azules en la playa de Taghazout", "قوارب زرقاء على الشاطئ أسفل قرية تغازوت"],
  "Saddled camel on the beach at Taghazout": ["Dromadaire sellé sur la plage de Taghazout", "Camello ensillado en la playa de Taghazout", "جمل مسرج على شاطئ تغازوت"],
  "Koutoubia minaret at sunset in Marrakech": ["Minaret de la Koutoubia au coucher du soleil à Marrakech", "Minarete de la Koutoubia al atardecer en Marrakech", "صومعة الكتبية عند الغروب في مراكش"],
  "Brass lanterns glowing in a Moroccan souk": ["Lanternes en laiton allumées dans un souk marocain", "Faroles de latón encendidos en un zoco marroquí", "فوانيس نحاسية مضيئة في سوق مغربي"],
  "Colourful sacks of dried flowers and spices in a Moroccan market": ["Sacs colorés de fleurs séchées et d’épices sur un marché marocain", "Sacos coloridos de flores secas y especias en un mercado marroquí", "أكياس ملونة من الزهور المجففة والتوابل في سوق مغربي"],
  "Road winding over the Atlas mountains": ["Route sinueuse dans les montagnes de l’Atlas", "Carretera sinuosa por las montañas del Atlas", "طريق متعرج فوق جبال الأطلس"],
  "Surfer throwing spray off the top of a blue wave": ["Surfeur au sommet d’une vague bleue", "Surfista en lo alto de una ola azul", "راكب أمواج ينثر الرذاذ فوق موجة زرقاء"],
  "Riders on horseback along the shoreline at sunset": ["Cavaliers le long du rivage au coucher du soleil", "Jinetes a caballo por la orilla al atardecer", "فرسان على طول الشاطئ عند الغروب"],
  "Camels and their guide in the dunes as the sun goes down": ["Dromadaires et leur guide dans les dunes au soleil couchant", "Camellos y su guía en las dunas al ponerse el sol", "جمال ومرشدها في الكثبان عند الغروب"],
  "Long shadows of camel riders on orange sand": ["Longues ombres d’une caravane sur le sable orange", "Largas sombras de una caravana sobre la arena naranja", "ظلال طويلة لراكبي الجمال على الرمل البرتقالي"],
  "Golden dunes with long afternoon shadows": ["Dunes dorées et longues ombres de l’après-midi", "Dunas doradas con largas sombras de la tarde", "كثبان ذهبية بظلال طويلة بعد الظهر"],
  "Sandboarder riding down a dune in a straw hat": ["Descente d’une dune en sandboard, chapeau de paille sur la tête", "Bajando una duna en sandboard con sombrero de paja", "متزلج على الرمال ينزل كثيبًا بقبعة من القش"],
  "Silver teapot and glass of Moroccan mint tea": ["Théière argentée et verre de thé à la menthe", "Tetera plateada y vaso de té a la menta", "إبريق فضي وكأس من الشاي المغربي بالنعناع"],
  "Black Ford Tourneo Custom, seen from the front": ["Ford Tourneo Custom noir, vu de face", "Ford Tourneo Custom negro, visto de frente", "فورد تورنيو كاستم سوداء من الأمام"],
  "Black Peugeot Traveller on the road, seen from the front": ["Peugeot Traveller noir sur la route, vu de face", "Peugeot Traveller negro en la carretera, visto de frente", "بيجو ترافلر سوداء على الطريق من الأمام"],
  "Black Peugeot Traveller driving away": ["Peugeot Traveller noir vu de l’arrière", "Peugeot Traveller negro alejándose", "بيجو ترافلر سوداء تبتعد على الطريق"],
  "Agadir’s marina, port and long beach from the Agadir Oufella hill": ["La marina, le port et la longue plage d’Agadir vus de la colline d’Agadir Oufella", "La marina, el puerto y la larga playa de Agadir desde la colina de Agadir Oufella", "مارينا أكادير وميناؤها وشاطئها الطويل من تلة أكادير أوفلا"],
  "Last light over Agadir’s bay and port": ["Dernières lueurs sur la baie et le port d’Agadir", "Última luz sobre la bahía y el puerto de Agadir", "آخر ضوء النهار فوق خليج أكادير ومينائها"],
  "Two women grinding argan nuts by hand on stone mills": ["Deux femmes broyant l’argan à la main sur des meules en pierre", "Dos mujeres moliendo argán a mano en molinos de piedra", "امرأتان تطحنان الأركان يدويًا على رحى حجرية"],
  "Covered alley of stalls in Souk El Had, Agadir": ["Allée couverte du Souk El Had, à Agadir", "Pasillo cubierto del Souk El Had, en Agadir", "ممر مسقوف بين دكاكين سوق الأحد في أكادير"],
  "Old cannons along the sea wall of the Skala in Essaouira": ["Vieux canons le long des remparts de la Skala, à Essaouira", "Antiguos cañones en la muralla de la Skala, en Essaouira", "مدافع قديمة على طول سور السقالة البحري في الصويرة"],
  "Crocodile with its jaws wide open": ["Crocodile, gueule grande ouverte", "Cocodrilo con las fauces abiertas", "تمساح فاغر الفم"],
  "Vegetable tagine steaming on a tiled table": ["Tajine de légumes fumant sur une table en zellige", "Tajín de verduras humeante sobre una mesa de azulejos", "طاجين خضار ساخن على طاولة من الزليج"],
  "Two glasses of fresh orange juice": ["Deux verres de jus d’orange frais", "Dos vasos de zumo de naranja natural", "كأسان من عصير البرتقال الطازج"],
  "Surfboard in the shallows at the end of the day": ["Planche de surf au bord de l’eau en fin de journée", "Tabla de surf en la orilla al final del día", "لوح ركمجة في المياه الضحلة آخر النهار"],
  "Saddled brown horse waiting on the beach": ["Cheval brun sellé sur la plage", "Caballo marrón ensillado en la playa", "حصان بني مسرج ينتظر على الشاطئ"],
  "Two quads riding down the Timlaline dunes at sunset": ["Deux quads dans les dunes de Timlaline au coucher du soleil", "Dos quads bajando las dunas de Timlaline al atardecer", "دراجتا كواد تنزلان كثبان تيملالين عند الغروب"],
  "Rider on a green quad crossing the dunes at dusk": ["Quad vert traversant les dunes au crépuscule", "Quad verde cruzando las dunas al anochecer", "سائق كواد أخضر يعبر الكثبان عند الغسق"],
  "Rider on a red quad waving on a dune track": ["Pilote d’un quad rouge saluant sur une piste de sable", "Piloto de un quad rojo saludando en una pista de arena", "سائق كواد أحمر يلوّح على مسلك رملي"],
  "Rider in helmet and goggles making a peace sign on a red quad": ["Pilote casqué faisant le signe de la paix sur un quad rouge", "Piloto con casco y gafas haciendo el signo de la paz en un quad rojo", "سائق بخوذة ونظارات يرفع إشارة السلام على كواد أحمر"],
  "Group getting ready beside their quads in the dunes": ["Groupe se préparant à côté des quads dans les dunes", "Grupo preparándose junto a los quads en las dunas", "مجموعة تستعد بجانب دراجات الكواد في الكثبان"],
};

const faq: Record<string, Row> = {
  "How do I book a transfer, excursion or activity?": ["Comment réserver un transfert, une excursion ou une activité ?", "¿Cómo reservo un traslado, una excursión o una actividad?", "كيف أحجز نقلاً أو رحلة أو نشاطًا؟"],
  "Choose a service in the search at the top of the page, add your dates and number of travellers, and search. Instant online booking is being rolled out — until it is live for your trip, our team confirms availability and the final price with you before anything is booked.": [
    "Choisissez un service dans la recherche en haut de la page, ajoutez vos dates et le nombre de voyageurs, puis lancez la recherche. La réservation immédiate en ligne arrive : en attendant, notre équipe confirme avec vous la disponibilité et le prix final avant toute réservation.",
    "Elige un servicio en el buscador de la parte superior, añade las fechas y el número de viajeros y busca. La reserva inmediata en línea está en camino: hasta entonces, nuestro equipo confirma contigo la disponibilidad y el precio final antes de reservar nada.",
    "اختر الخدمة في محرك البحث أعلى الصفحة، وأضف التواريخ وعدد المسافرين، ثم ابحث. الحجز الفوري عبر الإنترنت قادم قريبًا، وحتى ذلك الحين يؤكد لك فريقنا التوفر والسعر النهائي قبل أي حجز.",
  ],
  "Are transfer prices per person or per vehicle?": ["Le prix d’un transfert est-il par personne ou par véhicule ?", "¿El precio del traslado es por persona o por vehículo?", "هل سعر النقل للشخص أم للسيارة؟"],
  "Transfer prices are per vehicle, not per person, so the price stays the same whether you travel alone or with your group (within the vehicle’s capacity). Excursion and activity prices show whether they apply per person or per group.": [
    "Le prix d’un transfert est par véhicule, pas par personne : il reste le même que vous voyagiez seul ou en groupe (dans la limite des places). Pour les excursions et les activités, le prix indique s’il est par personne ou par groupe.",
    "El precio del traslado es por vehículo, no por persona: es el mismo si viajas solo o en grupo (hasta completar las plazas). En las excursiones y actividades se indica si el precio es por persona o por grupo.",
    "سعر النقل للسيارة وليس للشخص، لذلك يبقى نفسه سواء سافرت وحدك أو مع مجموعتك (في حدود عدد المقاعد). أما الرحلات والأنشطة فيوضح السعر إن كان للشخص أو للمجموعة.",
  ],
  "What happens if my flight is delayed?": ["Que se passe-t-il si mon vol a du retard ?", "¿Qué pasa si mi vuelo se retrasa?", "ماذا يحدث إذا تأخرت رحلتي الجوية؟"],
  "Airport pickups include flight tracking, so your driver plans around your actual landing time. Add your flight number when you book.": [
    "Pour les arrivées à l’aéroport, nous suivons votre vol : le chauffeur s’adapte à l’heure réelle d’atterrissage. Indiquez votre numéro de vol en réservant.",
    "En las recogidas en el aeropuerto seguimos tu vuelo, así que el conductor se adapta a la hora real de aterrizaje. Indica tu número de vuelo al reservar.",
    "عند الاستقبال في المطار نتابع رحلتك الجوية، فينظم السائق وقته حسب ساعة الهبوط الفعلية. أضف رقم رحلتك عند الحجز.",
  ],
  "When and how do I pay?": ["Quand et comment payer ?", "¿Cuándo y cómo pago?", "متى وكيف أدفع؟"],
  "Payment options and timing are shown clearly before you confirm a booking. You will never be charged during a search.": [
    "Les moyens et le moment du paiement sont indiqués clairement avant que vous confirmiez. Rien n’est jamais débité pendant une recherche.",
    "Las formas y el momento de pago se muestran claramente antes de confirmar. Nunca se cobra nada durante una búsqueda.",
    "تظهر طرق الدفع وموعده بوضوح قبل تأكيد الحجز. لا يُقتطع أي مبلغ أثناء البحث.",
  ],
  "Can I cancel or change my booking?": ["Puis-je annuler ou modifier ma réservation ?", "¿Puedo cancelar o cambiar mi reserva?", "هل يمكنني إلغاء حجزي أو تغييره؟"],
  "Cancellation and change conditions depend on the service and are shown before you confirm. If your plans change, contact our support team as early as possible and we will help.": [
    "Les conditions d’annulation et de modification dépendent du service et sont indiquées avant la confirmation. Si vos plans changent, contactez-nous dès que possible et nous vous aiderons.",
    "Las condiciones de cancelación y cambio dependen del servicio y se muestran antes de confirmar. Si cambian tus planes, escríbenos cuanto antes y te ayudaremos.",
    "تختلف شروط الإلغاء والتغيير حسب الخدمة وتظهر قبل التأكيد. إذا تغيرت خططك، تواصل معنا في أقرب وقت وسنساعدك.",
  ],
  "How much luggage can I bring?": ["Combien de bagages puis-je emporter ?", "¿Cuánto equipaje puedo llevar?", "كم من الأمتعة يمكنني أن أحضر؟"],
  "Luggage space depends on the vehicle category. If you are travelling with surfboards, golf bags or more than one large suitcase per person, mention it when booking so we can assign a suitable vehicle.": [
    "La place dépend du véhicule. Si vous voyagez avec des planches de surf, des sacs de golf ou plus d’une grande valise par personne, dites-le en réservant pour que nous prévoyions le bon véhicule.",
    "El espacio depende del vehículo. Si viajas con tablas de surf, bolsas de golf o más de una maleta grande por persona, dilo al reservar y asignaremos el vehículo adecuado.",
    "تختلف مساحة الأمتعة حسب السيارة. إذا كنت تسافر مع ألواح ركمجة أو حقائب غولف أو أكثر من حقيبة كبيرة لكل شخص، فأخبرنا عند الحجز لنخصص لك السيارة المناسبة.",
  ],
  "Do you provide child seats?": ["Proposez-vous des sièges enfant ?", "¿Tenéis sillas para niños?", "هل توفرون مقاعد للأطفال؟"],
  "Let us know the ages of any children travelling when you book, and we will confirm child seat availability for your vehicle.": [
    "Indiquez l’âge des enfants en réservant, et nous vous confirmerons les sièges disponibles pour votre véhicule.",
    "Dinos la edad de los niños al reservar y te confirmaremos las sillas disponibles para tu vehículo.",
    "أخبرنا بأعمار الأطفال عند الحجز وسنؤكد لك توفر المقاعد في سيارتك.",
  ],
  "Do you offer transfers outside Agadir?": ["Proposez-vous des transferts en dehors d’Agadir ?", "¿Hacéis traslados fuera de Agadir?", "هل تقدمون النقل خارج أكادير؟"],
  "Yes. Besides Agadir and Taghazout Bay, we cover routes to Paradise Valley, Taroudant, Tiznit, Mirleft, Sidi Ifni, Essaouira and Marrakech, including Marrakech Airport.": [
    "Oui. En plus d’Agadir et de la baie de Taghazout, nous allons à la Vallée du Paradis, Taroudant, Tiznit, Mirleft, Sidi Ifni, Essaouira et Marrakech, aéroport compris.",
    "Sí. Además de Agadir y la bahía de Taghazout, llegamos al Valle del Paraíso, Tarudant, Tiznit, Mirleft, Sidi Ifni, Essaouira y Marrakech, incluido su aeropuerto.",
    "نعم. إضافة إلى أكادير وخليج تغازوت، نصل إلى وادي الجنة وتارودانت وتيزنيت وميرلفت وسيدي إفني والصويرة ومراكش، بما في ذلك مطار مراكش.",
  ],
  "Can I plan my own day trip?": ["Puis-je organiser ma propre excursion ?", "¿Puedo organizar mi propia excursión?", "هل يمكنني تنظيم رحلتي بنفسي؟"],
  "Yes. With a full day and a private driver you decide the route and the stops. Tell us what you would like to see and we will help you plan realistic timings.": [
    "Oui. Avec un chauffeur privé pour la journée, vous choisissez l’itinéraire et les arrêts. Dites-nous ce que vous voulez voir et nous vous aiderons à prévoir des horaires réalistes.",
    "Sí. Con un conductor privado todo el día, tú decides la ruta y las paradas. Dinos qué quieres ver y te ayudaremos a calcular los horarios.",
    "نعم. مع سائق خاص ليوم كامل، أنت من يقرر المسار والتوقفات. أخبرنا بما تود رؤيته وسنساعدك على وضع مواعيد واقعية.",
  ],
};

export const translations: Record<string, Row> = { ...places, ...excursions, ...activities, ...photoDescriptions, ...faq };
