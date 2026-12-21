-- =====================================================================
-- AgadirToursHub — migration 03 (run once, after 01 and 02)
-- Adds round-trip details to bookings, for transfer requests sent from
-- the website search. Safe for existing data: only adds empty columns.
-- =====================================================================

ALTER TABLE bookings
  ADD COLUMN trip_type   ENUM('one_way','round_trip') NULL AFTER flight_number,
  ADD COLUMN return_date DATE NULL AFTER trip_type,
  ADD COLUMN return_time TIME NULL AFTER return_date;
