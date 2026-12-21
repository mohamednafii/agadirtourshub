-- =====================================================================
-- AgadirToursHub — starting content (step 1)
-- Generated from the website's current data (data/experiences.ts and
-- data/transfers.ts). Run AFTER 01_schema.sql.
-- Prices/texts marked *_confirmed = 0 still have to be checked by the owner.
-- =====================================================================

SET NAMES utf8mb4;
START TRANSACTION;

-- Paradise Valley day trip
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('paradise-valley', 'paradise-valley-day-trip', 'excursion', 'published', 'Paradise Valley day trip', 'Atlas foothills', 'paradise-valley', 'Palm-lined gorges and natural rock pools in the foothills of the High Atlas, with an argan cooperative visit and lunch at a local auberge.', 'Most popular',
  300, 420, 'Pickup from Agadir & Taghazout', NULL,
  1000, 'MAD', 'per_vehicle', 'from', 0,
  '["Leave the coast behind for the palm gorges of Paradise Valley, in the foothills of the High Atlas. Your private driver takes you up the valley road at your own pace.","On the way you stop at a women’s argan cooperative, then spend time at the natural rock pools before lunch at a local auberge."]', '["Stop at an argan cooperative","Swim and relax at the natural pools","Lunch at a local restaurant-auberge","Fresh juice in the valley","Private vehicle and driver for your group"]', '[{"title":"Argan cooperative","description":"See how argan oil is made by hand, and taste amlou and argan products."},{"title":"Natural pools","description":"Walk down to the turquoise rock pools between the palms. Time to swim or relax in the shade."},{"title":"Lunch at the auberge","description":"Moroccan lunch at a restaurant-auberge in the valley."},{"title":"Fresh juice","description":"A fresh juice before the drive back to the coast."}]', '["Hotel pickup and drop-off","Private air-conditioned vehicle","Driver for the day"]', '["Purchases at the cooperative","Tips"]', '["Bring swimwear, a towel and shoes you can walk on rocks with.","Water levels in the pools depend on the season."]',
  0, 10, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'paradise-valley'), '/images/destinations/paradise-valley-rock-pools.webp', 'Clear turquoise pool fed by small waterfalls in the palm gorges of Paradise Valley', NULL, 1672, 941, '52% 62%', 1, 0),
  ((SELECT id FROM experiences WHERE code = 'paradise-valley'), NULL, NULL, 'Women at the argan cooperative', NULL, NULL, NULL, 0, 1),
  ((SELECT id FROM experiences WHERE code = 'paradise-valley'), NULL, NULL, 'Natural pool with swimmers', NULL, NULL, NULL, 0, 2),
  ((SELECT id FROM experiences WHERE code = 'paradise-valley'), NULL, NULL, 'Lunch table at the auberge', NULL, NULL, NULL, 0, 3),
  ((SELECT id FROM experiences WHERE code = 'paradise-valley'), NULL, NULL, 'Fresh juice / valley view', NULL, NULL, NULL, 0, 4);

-- Essaouira day trip
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('essaouira-day-trip', 'essaouira-day-trip', 'excursion', 'published', 'Essaouira day trip', 'Essaouira', 'essaouira', 'The whitewashed medina, ramparts and fishing port of Morocco’s Atlantic gem, with free time to explore.', NULL,
  540, NULL, 'Pickup from Agadir & Taghazout', NULL,
  750, 'MAD', 'per_person', 'from', 0,
  '["A full day on the Atlantic coast north of Agadir. Your private driver takes you along the coast road to Essaouira, a UNESCO-listed medina known for its ramparts, galleries and blue fishing boats."]', '["Scenic coast road from Agadir","Free time in the medina and souks","The Skala ramparts and their sea views","The fishing port and its blue boats","Private vehicle and driver for your group"]', '[{"title":"Coast road to Essaouira","description":"Drive north along the Atlantic coast, with photo stops on the way."},{"title":"Medina & souks","description":"Wander the whitewashed lanes, craft shops and spice stalls."},{"title":"Skala ramparts","description":"Walk the old sea walls and their cannons above the ocean."},{"title":"Fishing port","description":"See the blue boats and the day’s catch. Lunch wherever you like."}]', '["Hotel pickup and drop-off","Private air-conditioned vehicle","Driver for the day"]', '["Lunch and drinks","Guided tour of the medina","Tips"]', NULL,
  0, 20, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'essaouira-day-trip'), '/images/destinations/essaouira.webp', 'Essaouira’s white medina and stone ramparts above the Atlantic', NULL, 375, 162, '60% 50%', 1, 0),
  ((SELECT id FROM experiences WHERE code = 'essaouira-day-trip'), NULL, NULL, 'Blue fishing boats in the port', NULL, NULL, NULL, 0, 1),
  ((SELECT id FROM experiences WHERE code = 'essaouira-day-trip'), NULL, NULL, 'Skala ramparts and cannons', NULL, NULL, NULL, 0, 2),
  ((SELECT id FROM experiences WHERE code = 'essaouira-day-trip'), NULL, NULL, 'Medina street / souk', NULL, NULL, NULL, 0, 3),
  ((SELECT id FROM experiences WHERE code = 'essaouira-day-trip'), NULL, NULL, 'Coast road view', NULL, NULL, NULL, 0, 4);

-- Agadir city tour
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('agadir-city-tour', 'agadir-city-tour', 'excursion', 'published', 'Agadir city tour', 'Agadir', 'agadir', 'Crocoparc, the Souk El Had market and the Agadir Oufella kasbah with its view over the bay, with a private driver.', NULL,
  300, 360, 'Pickup anywhere in Agadir', NULL,
  1200, 'MAD', 'per_vehicle', 'from', 0,
  '["Discover Agadir’s highlights in one relaxed day, with your own driver from your hotel door.","Start among the crocodiles and gardens of Crocoparc, shop at the huge Souk El Had, then finish on the Agadir Oufella hill for the best view over the bay."]', '["Visit Crocoparc","Explore the Souk El Had market","Stop at Delphine Place","Panoramic view from the Agadir Oufella kasbah","Lunch break wherever you want"]', '[{"title":"Crocoparc","description":"Botanical gardens and more than 300 Nile crocodiles."},{"title":"Souk El Had","description":"Agadir’s great market: spices, argan, crafts, fruit and more."},{"title":"Delphine Place"},{"title":"Agadir Oufella","description":"The kasbah hill above the city, with a panoramic view over the bay and the port."}]', '["Hotel pickup and drop-off","Private air-conditioned vehicle","Driver for the day"]', '["Entrance fees (Crocoparc)","Lunch and drinks","Tips"]', '["The lunch break is flexible: tell your driver where you would like to eat."]',
  0, 30, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'agadir-city-tour'), NULL, NULL, 'Agadir Oufella kasbah overlooking the bay', NULL, NULL, NULL, 1, 0),
  ((SELECT id FROM experiences WHERE code = 'agadir-city-tour'), NULL, NULL, 'Crocodiles at Crocoparc', NULL, NULL, NULL, 0, 1),
  ((SELECT id FROM experiences WHERE code = 'agadir-city-tour'), NULL, NULL, 'Stalls at Souk El Had', NULL, NULL, NULL, 0, 2),
  ((SELECT id FROM experiences WHERE code = 'agadir-city-tour'), NULL, NULL, 'Delphine Place', NULL, NULL, NULL, 0, 3),
  ((SELECT id FROM experiences WHERE code = 'agadir-city-tour'), NULL, NULL, 'View over the bay from Agadir Oufella', NULL, NULL, NULL, 0, 4);

-- Timlaline dunes at sunset
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('timlaline-sunset', 'timlaline-sunset', 'excursion', 'published', 'Timlaline dunes at sunset', 'Timlaline dunes', 'agadir', 'An afternoon in the golden dunes: quad, camel ride and sandboarding, then Moroccan tea as the sun goes down.', NULL,
  240, 300, 'Pickup from Agadir & Taghazout', 'Departure around 3:00 pm, back after sunset',
  800, 'MAD', 'per_person', 'fixed', 1,
  '["Swap the beach for the dunes. In the afternoon your driver takes you to the golden sand of Timlaline for an outdoor half-day that ends with the sunset."]', '["Quad riding","Camel riding","Sandboarding","Moroccan tea with the sunset"]', '[{"title":"Arrival in the dunes","time":"≈ 3:00 pm"},{"title":"Quad riding","description":"Ride across the dunes and sandy tracks."},{"title":"Camel riding","description":"A slow ride through the dunes."},{"title":"Sandboarding","description":"Slide down the soft dunes — no experience needed."},{"title":"Tea time with the sunset","description":"Moroccan mint tea while the sun goes down over the dunes.","time":"Sunset"}]', '["Hotel pickup and drop-off","Quad riding","Camel riding","Sandboarding","Moroccan tea"]', '["Tips"]', '["Wear closed shoes and bring sunglasses.","Bring a light jacket: it gets cooler after sunset."]',
  0, 40, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'timlaline-sunset'), NULL, NULL, 'Quads or camels in the Timlaline dunes at sunset', NULL, NULL, NULL, 1, 0),
  ((SELECT id FROM experiences WHERE code = 'timlaline-sunset'), NULL, NULL, 'Quad riding in the dunes', NULL, NULL, NULL, 0, 1),
  ((SELECT id FROM experiences WHERE code = 'timlaline-sunset'), NULL, NULL, 'Camel ride', NULL, NULL, NULL, 0, 2),
  ((SELECT id FROM experiences WHERE code = 'timlaline-sunset'), NULL, NULL, 'Sandboarding', NULL, NULL, NULL, 0, 3),
  ((SELECT id FROM experiences WHERE code = 'timlaline-sunset'), NULL, NULL, 'Tea at sunset', NULL, NULL, NULL, 0, 4);

-- Quad biking in the dunes
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('quad-biking', 'quad-biking-agadir', 'activity', 'published', 'Quad biking in the dunes', 'Near Agadir', 'agadir', 'Ride across sand dunes and coastal tracks with an experienced guide.', NULL,
  120, NULL, NULL, NULL,
  400, 'MAD', 'per_person', 'from', 0,
  NULL, NULL, NULL, NULL, NULL, NULL,
  0, 50, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'quad-biking'), '/images/activities/quad-biking.webp', 'Rider on a red quad bike in golden sand dunes', NULL, 376, 134, '60% 50%', 1, 0);

-- Camel ride at sunset
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('camel-riding', 'camel-ride-agadir', 'activity', 'published', 'Camel ride at sunset', 'Near Agadir', 'agadir', 'A slow, scenic camel trek along the coast as the sun goes down.', NULL,
  60, NULL, NULL, NULL,
  200, 'MAD', 'per_person', 'from', 0,
  NULL, NULL, NULL, NULL, NULL, NULL,
  0, 60, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'camel-riding'), '/images/activities/camel-riding.webp', 'Camel caravan walking along the beach at sunset', NULL, 372, 134, NULL, 1, 0);

-- Horse riding on the beach
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('horse-riding', 'horse-riding-agadir', 'activity', 'published', 'Horse riding on the beach', 'Agadir coast', 'agadir', 'Canter along wide Atlantic beaches, suitable for beginners and experienced riders.', NULL,
  60, NULL, NULL, NULL,
  300, 'MAD', 'per_person', 'from', 0,
  NULL, NULL, NULL, NULL, NULL, NULL,
  0, 70, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'horse-riding'), '/images/activities/horse-riding.webp', 'Rider on a chestnut horse at the water’s edge', NULL, 312, 134, NULL, 1, 0);

-- Surf lesson
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('surf-lessons', 'surf-lessons-taghazout', 'activity', 'published', 'Surf lesson', 'Taghazout Bay', 'taghazout', 'Learn to surf on one of Morocco’s best-known surf coasts, with equipment provided.', NULL,
  120, NULL, NULL, NULL,
  200, 'MAD', 'per_person', 'from', 0,
  NULL, NULL, NULL, NULL, NULL, NULL,
  0, 80, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'surf-lessons'), '/images/activities/surfing.webp', 'Surfer riding a turquoise wave', NULL, 266, 134, NULL, 1, 0);

-- Sandboarding
INSERT INTO experiences (code, slug, type, status, title, location, destination_code, summary, badge,
  duration_min_minutes, duration_max_minutes, pickup, schedule,
  price_amount, price_currency, price_basis, price_qualifier, price_confirmed,
  overview, highlights, itinerary, included, not_included, good_to_know,
  content_confirmed, sort_order, published_at)
VALUES ('sandboarding', 'sandboarding-agadir', 'activity', 'published', 'Sandboarding', 'Dunes near Agadir', 'agadir', 'Carve down soft dunes on a sandboard — no previous experience needed.', NULL,
  120, NULL, NULL, NULL,
  300, 'MAD', 'per_person', 'from', 0,
  NULL, NULL, NULL, NULL, NULL, NULL,
  0, 90, NOW());

INSERT INTO experience_photos (experience_id, file_path, alt_text, hint, width, height, focus, is_cover, position) VALUES
  ((SELECT id FROM experiences WHERE code = 'sandboarding'), '/images/activities/sandboarding.webp', 'Sandboarder riding down a steep golden dune', NULL, 255, 134, NULL, 1, 0);

-- Transfer routes
INSERT INTO transfer_routes (code, slug, kind, status, from_location_code, to_location_code, from_label, to_label,
  distance_km, duration_minutes, price_amount, price_currency, price_basis, price_qualifier, price_confirmed, sort_order) VALUES
  ('aga-agadir', 'agadir-airport-to-agadir', 'airport', 'published', 'aga-airport', 'agadir-bay', 'Agadir Airport', 'Agadir City', 28, 35, 250, 'MAD', 'per_vehicle', 'from', 0, 10),
  ('aga-taghazout', 'agadir-airport-to-taghazout', 'airport', 'published', 'aga-airport', 'taghazout', 'Agadir Airport', 'Taghazout', 45, 50, 300, 'MAD', 'per_vehicle', 'from', 0, 20),
  ('agadir-essaouira', 'agadir-to-essaouira', 'intercity', 'published', 'agadir-centre', 'essaouira', 'Agadir', 'Essaouira', 175, 165, 600, 'MAD', 'per_vehicle', 'from', 0, 30),
  ('agadir-marrakech', 'agadir-to-marrakech', 'intercity', 'published', 'agadir-centre', 'marrakech-city', 'Agadir', 'Marrakech', 250, 195, 900, 'MAD', 'per_vehicle', 'from', 0, 40);

COMMIT;
