-- =====================================================================
-- AgadirToursHub — database schema (step 1)
--
-- Target: Hostinger MySQL (MariaDB 10.5+ or MySQL 8). Import it in
-- phpMyAdmin into the database you created in hPanel: this file does not
-- create the database itself (shared hosting does not allow it).
--
-- Run 01_schema.sql first, then 02_seed.sql.
-- Safe to re-run: it drops and recreates every table (ALL DATA IS LOST).
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS experience_photos;
DROP TABLE IF EXISTS experiences;
DROP TABLE IF EXISTS transfer_routes;
DROP TABLE IF EXISTS admin_users;

SET FOREIGN_KEY_CHECKS = 1;

-- ---------------------------------------------------------------------
-- The site owner's login. Only one admin; there is no public sign-up.
-- The row is created by the backend's "create admin" script, which
-- stores an Argon2 hash — never a plain password.
-- ---------------------------------------------------------------------
CREATE TABLE admin_users (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email           VARCHAR(190) NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  full_name       VARCHAR(120) NULL,
  is_active       TINYINT(1)   NOT NULL DEFAULT 1,
  last_login_at   DATETIME     NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admin_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Excursions and activities (one table, `type` tells them apart).
-- The list fields are JSON arrays so the admin form can add/remove lines:
--   overview, highlights, included, not_included, good_to_know: ["text", ...]
--   itinerary: [{"title": "...", "description": "...", "time": "..."}, ...]
-- NULL in these columns = the experience has no page of its own yet.
-- ---------------------------------------------------------------------
CREATE TABLE experiences (
  id                    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code                  VARCHAR(64)  NOT NULL COMMENT 'Stable id used by the website, e.g. paradise-valley',
  slug                  VARCHAR(120) NOT NULL COMMENT 'URL: /excursions/<slug>',
  type                  ENUM('excursion','activity') NOT NULL,
  status                ENUM('draft','published') NOT NULL DEFAULT 'draft',
  title                 VARCHAR(160) NOT NULL,
  location              VARCHAR(120) NOT NULL,
  destination_code      VARCHAR(64)  NOT NULL COMMENT 'agadir, paradise-valley, essaouira, taghazout...',
  summary               TEXT         NOT NULL,
  badge                 VARCHAR(40)  NULL COMMENT 'Small label on the card, e.g. Most popular',
  duration_min_minutes  SMALLINT UNSIGNED NOT NULL,
  duration_max_minutes  SMALLINT UNSIGNED NULL,
  pickup                VARCHAR(160) NULL,
  schedule              VARCHAR(160) NULL,
  price_amount          DECIMAL(10,2) NULL COMMENT 'NULL = price on request',
  price_currency        CHAR(3)      NOT NULL DEFAULT 'MAD',
  price_basis           ENUM('per_person','per_vehicle','per_group') NULL,
  price_qualifier       ENUM('from','fixed') NOT NULL DEFAULT 'from',
  price_confirmed       TINYINT(1)   NOT NULL DEFAULT 0,
  overview              JSON NULL,
  highlights            JSON NULL,
  itinerary             JSON NULL,
  included              JSON NULL,
  not_included          JSON NULL,
  good_to_know          JSON NULL,
  content_confirmed     TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '1 once the owner has checked the texts',
  sort_order            SMALLINT     NOT NULL DEFAULT 0,
  published_at          DATETIME     NULL,
  created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_experiences_code (code),
  UNIQUE KEY uq_experiences_slug (slug),
  KEY ix_experiences_listing (type, status, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Photos of an experience. One row per photo slot:
--   is_cover = 1   → main photo (cards + top of the page)
--   file_path NULL → empty slot: the site shows a placeholder with `hint`
-- ---------------------------------------------------------------------
CREATE TABLE experience_photos (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  experience_id  INT UNSIGNED NOT NULL,
  file_path      VARCHAR(255) NULL COMMENT 'e.g. /uploads/experiences/8f3a1c.webp',
  alt_text       VARCHAR(255) NULL COMMENT 'Description for Google and screen readers',
  hint           VARCHAR(160) NULL COMMENT 'What the photo should show (placeholder text)',
  width          SMALLINT UNSIGNED NULL,
  height         SMALLINT UNSIGNED NULL,
  focus          VARCHAR(20)  NULL COMMENT 'CSS object-position, e.g. 50% 60%',
  is_cover       TINYINT(1)   NOT NULL DEFAULT 0,
  position       SMALLINT     NOT NULL DEFAULT 0,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_photos_experience (experience_id, is_cover, position),
  CONSTRAINT fk_photos_experience FOREIGN KEY (experience_id)
    REFERENCES experiences (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Transfer routes and their "from" prices (editable by the admin).
-- Location codes match the website's location list (aga-airport, ...).
-- ---------------------------------------------------------------------
CREATE TABLE transfer_routes (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code                VARCHAR(64)  NOT NULL,
  slug                VARCHAR(120) NOT NULL,
  kind                ENUM('airport','intercity') NOT NULL,
  status              ENUM('draft','published') NOT NULL DEFAULT 'draft',
  from_location_code  VARCHAR(64)  NOT NULL,
  to_location_code    VARCHAR(64)  NOT NULL,
  from_label          VARCHAR(120) NOT NULL,
  to_label            VARCHAR(120) NOT NULL,
  distance_km         SMALLINT UNSIGNED NULL,
  duration_minutes    SMALLINT UNSIGNED NULL,
  price_amount        DECIMAL(10,2) NULL,
  price_currency      CHAR(3)      NOT NULL DEFAULT 'MAD',
  price_basis         ENUM('per_person','per_vehicle','per_group') NOT NULL DEFAULT 'per_vehicle',
  price_qualifier     ENUM('from','fixed') NOT NULL DEFAULT 'from',
  price_confirmed     TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order          SMALLINT     NOT NULL DEFAULT 0,
  created_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_transfer_routes_code (code),
  UNIQUE KEY uq_transfer_routes_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Reservations sent from the website (or added by the admin after a
-- phone / WhatsApp request). Every new one starts as 'pending' until the
-- admin confirms or rejects it.
-- `service_title` keeps the name as it was when booked, even if the
-- experience is renamed or deleted later.
-- ---------------------------------------------------------------------
CREATE TABLE bookings (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference           VARCHAR(20)  NOT NULL COMMENT 'Shown to the customer, e.g. ATH-24A7K9',
  service_type        ENUM('excursion','activity','transfer') NOT NULL,
  experience_id       INT UNSIGNED NULL,
  transfer_route_id   INT UNSIGNED NULL,
  service_title       VARCHAR(200) NOT NULL,
  service_date        DATE         NOT NULL,
  service_time        TIME         NULL,
  adults              TINYINT UNSIGNED NOT NULL DEFAULT 1,
  children            TINYINT UNSIGNED NOT NULL DEFAULT 0,
  -- transfers only
  pickup_location     VARCHAR(200) NULL COMMENT 'Hotel / address / airport',
  dropoff_location    VARCHAR(200) NULL,
  flight_number       VARCHAR(20)  NULL,
  -- customer
  customer_name       VARCHAR(120) NOT NULL,
  customer_email      VARCHAR(190) NOT NULL,
  customer_phone      VARCHAR(40)  NOT NULL,
  customer_country    VARCHAR(80)  NULL,
  customer_message    TEXT         NULL,
  -- handled by the admin
  status              ENUM('pending','confirmed','rejected','cancelled','completed') NOT NULL DEFAULT 'pending',
  quoted_amount       DECIMAL(10,2) NULL COMMENT 'Final price agreed with the customer',
  currency            CHAR(3)      NOT NULL DEFAULT 'MAD',
  admin_note          TEXT         NULL COMMENT 'Private, never shown to the customer',
  source              ENUM('website','whatsapp','phone','email','other') NOT NULL DEFAULT 'website',
  confirmed_at        DATETIME     NULL,
  cancelled_at        DATETIME     NULL,
  created_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_bookings_reference (reference),
  KEY ix_bookings_status_date (status, service_date),
  KEY ix_bookings_service_date (service_date),
  KEY ix_bookings_created (created_at),
  CONSTRAINT fk_bookings_experience FOREIGN KEY (experience_id)
    REFERENCES experiences (id) ON DELETE SET NULL,
  CONSTRAINT fk_bookings_transfer FOREIGN KEY (transfer_route_id)
    REFERENCES transfer_routes (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Messages from the contact form.
-- ---------------------------------------------------------------------
CREATE TABLE contact_messages (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name         VARCHAR(120) NOT NULL,
  email        VARCHAR(190) NOT NULL,
  phone        VARCHAR(40)  NULL,
  subject      VARCHAR(200) NULL,
  body         TEXT         NOT NULL,
  status       ENUM('new','read','replied','archived') NOT NULL DEFAULT 'new',
  admin_note   TEXT         NULL,
  read_at      DATETIME     NULL,
  replied_at   DATETIME     NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_messages_status (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
