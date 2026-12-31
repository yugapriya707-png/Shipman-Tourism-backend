-- =============================================================================
-- SHIPMAN TOURISM — Bus Rental Booking System
-- PostgreSQL Database Schema (Production DDL)
-- Strictly Bus Rentals Only
-- =============================================================================

-- 1. users (Customers — Mobile OTP or Email login)
CREATE TABLE IF NOT EXISTS users (
  id                SERIAL PRIMARY KEY,
  full_name         VARCHAR(120) NOT NULL DEFAULT 'Shipman Guest',
  email             VARCHAR(160) UNIQUE,
  country_code      VARCHAR(8)   NOT NULL DEFAULT '+91',
  phone             VARCHAR(20)  NOT NULL UNIQUE,
  mobile_verified   BOOLEAN      NOT NULL DEFAULT FALSE,
  password_hash     VARCHAR(255),
  role              VARCHAR(20)  NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  is_active         BOOLEAN      NOT NULL DEFAULT TRUE,
  reset_token_hash  VARCHAR(255),
  reset_token_expires_at TIMESTAMPTZ,
  last_login_at     TIMESTAMPTZ,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role  ON users(role);

-- 2. admins (Exclusive Admin Authentication — Email + Password)
CREATE TABLE IF NOT EXISTS admins (
  id                SERIAL PRIMARY KEY,
  full_name         VARCHAR(120) NOT NULL,
  email             VARCHAR(160) NOT NULL UNIQUE,
  phone             VARCHAR(20),
  password_hash     VARCHAR(255) NOT NULL,
  designation       VARCHAR(100) NOT NULL DEFAULT 'Operations Manager',
  department        VARCHAR(100) NOT NULL DEFAULT 'Fleet & Bookings',
  is_super_admin    BOOLEAN      NOT NULL DEFAULT TRUE,
  is_active         BOOLEAN      NOT NULL DEFAULT TRUE,
  last_login_at     TIMESTAMPTZ,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);

-- 3. otp_verifications (Hashed 6-digit OTPs with expiry & attempt tracking)
CREATE TABLE IF NOT EXISTS otp_verifications (
  id                  SERIAL PRIMARY KEY,
  country_code        VARCHAR(8)   NOT NULL DEFAULT '+91',
  mobile_number       VARCHAR(20)  NOT NULL,
  full_phone          VARCHAR(28)  NOT NULL,
  otp_hash            VARCHAR(255) NOT NULL,
  purpose             VARCHAR(40)  NOT NULL DEFAULT 'login',
  expires_at          TIMESTAMPTZ  NOT NULL,
  attempts            INTEGER      NOT NULL DEFAULT 0,
  max_attempts        INTEGER      NOT NULL DEFAULT 5,
  is_used             BOOLEAN      NOT NULL DEFAULT FALSE,
  verified_at         TIMESTAMPTZ,
  ip_address          VARCHAR(64),
  provider_message_id VARCHAR(120),
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_otp_full_phone_used ON otp_verifications(full_phone, is_used);
CREATE INDEX IF NOT EXISTS idx_otp_expires_at      ON otp_verifications(expires_at);

-- 4. customer_profiles
CREATE TABLE IF NOT EXISTS customer_profiles (
  id                  SERIAL PRIMARY KEY,
  user_id             INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  address             TEXT,
  city                VARCHAR(100),
  state               VARCHAR(100) DEFAULT 'Tamil Nadu',
  pincode             VARCHAR(10),
  emergency_contact   VARCHAR(20),
  driving_licence_no  VARCHAR(60),
  date_of_birth       DATE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. buses
CREATE TABLE IF NOT EXISTS buses (
  id                    SERIAL PRIMARY KEY,
  bus_code              VARCHAR(30)  NOT NULL UNIQUE,
  name                  VARCHAR(150) NOT NULL,
  slug                  VARCHAR(180) NOT NULL UNIQUE,
  registration_number   VARCHAR(40)  NOT NULL UNIQUE,
  category              VARCHAR(80)  NOT NULL,
  brand                 VARCHAR(80),
  model_year            INTEGER,
  seating_capacity      INTEGER      NOT NULL CHECK (seating_capacity > 0),
  ac_type               VARCHAR(10)  NOT NULL CHECK (ac_type IN ('AC', 'Non-AC')),
  seat_type             VARCHAR(25)  NOT NULL CHECK (seat_type IN ('Seater', 'Sleeper', 'Seater & Sleeper')),
  fuel_type             VARCHAR(30)  DEFAULT 'Diesel',
  description           TEXT,
  main_image_url        VARCHAR(500) NOT NULL,
  main_image_public_id  VARCHAR(255),
  availability_status   VARCHAR(20)  NOT NULL DEFAULT 'Available'
                        CHECK (availability_status IN ('Available', 'Booked', 'Maintenance', 'Inactive')),
  is_featured           BOOLEAN      NOT NULL DEFAULT FALSE,
  base_location         VARCHAR(150) NOT NULL DEFAULT 'Sempatti Bus Stand, Dindigul',
  rating                NUMERIC(3,2) NOT NULL DEFAULT 4.80,
  created_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_buses_category ON buses(category);
CREATE INDEX IF NOT EXISTS idx_buses_ac_type  ON buses(ac_type);
CREATE INDEX IF NOT EXISTS idx_buses_status   ON buses(availability_status);

-- 6. bus_images
CREATE TABLE IF NOT EXISTS bus_images (
  id          SERIAL PRIMARY KEY,
  bus_id      INTEGER      NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
  image_url   VARCHAR(500) NOT NULL,
  public_id   VARCHAR(255),
  caption     VARCHAR(150),
  is_primary  BOOLEAN      NOT NULL DEFAULT FALSE,
  sort_order  INTEGER      NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_bus_images_bus ON bus_images(bus_id);

-- 7. bus_facilities
CREATE TABLE IF NOT EXISTS bus_facilities (
  id            SERIAL PRIMARY KEY,
  bus_id        INTEGER      NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
  facility_name VARCHAR(100) NOT NULL,
  icon_key      VARCHAR(60),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 8. bus_pricing (Rate card managed by Admin; NEVER exposed publicly on listing cards)
CREATE TABLE IF NOT EXISTS bus_pricing (
  id                        SERIAL PRIMARY KEY,
  bus_id                    INTEGER       NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
  pricing_type              VARCHAR(20)   NOT NULL CHECK (pricing_type IN ('one_day', 'two_day', 'three_day', 'weekly', 'custom')),
  label                     VARCHAR(100)  NOT NULL,
  min_days                  INTEGER       NOT NULL DEFAULT 1,
  max_days                  INTEGER,
  original_price            NUMERIC(10,2) NOT NULL,
  offer_price               NUMERIC(10,2) NOT NULL,
  extra_day_rate            NUMERIC(10,2) NOT NULL DEFAULT 0,
  km_limit_per_day          INTEGER       NOT NULL DEFAULT 250,
  extra_km_charge           NUMERIC(10,2) NOT NULL DEFAULT 18,
  driver_allowance_per_day  NUMERIC(10,2) NOT NULL DEFAULT 500,
  additional_charges        NUMERIC(10,2) NOT NULL DEFAULT 0,
  tax_rate_percent          NUMERIC(5,2)  NOT NULL DEFAULT 5.00,
  advance_amount            NUMERIC(10,2) NOT NULL DEFAULT 1000,
  security_deposit          NUMERIC(10,2) NOT NULL DEFAULT 2000,
  additional_deposit        NUMERIC(10,2) NOT NULL DEFAULT 5000,
  is_active                 BOOLEAN       NOT NULL DEFAULT TRUE,
  effective_from            DATE          NOT NULL DEFAULT CURRENT_DATE,
  effective_to              DATE,
  notes                     VARCHAR(255),
  created_at                TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_bus_pricing_active ON bus_pricing(bus_id, is_active);

-- 9. offers & offer_buses
CREATE TABLE IF NOT EXISTS offers (
  id                  SERIAL PRIMARY KEY,
  title               VARCHAR(160)  NOT NULL,
  code                VARCHAR(40)   NOT NULL UNIQUE,
  offer_type          VARCHAR(60)   NOT NULL,
  description         TEXT,
  banner_text         VARCHAR(120),
  discount_type       VARCHAR(20)   NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value      NUMERIC(10,2) NOT NULL,
  min_rental_amount   NUMERIC(10,2) NOT NULL DEFAULT 0,
  max_discount_amount NUMERIC(10,2),
  start_date          DATE          NOT NULL,
  end_date            DATE          NOT NULL,
  is_active           BOOLEAN       NOT NULL DEFAULT TRUE,
  apply_to_all_buses  BOOLEAN       NOT NULL DEFAULT FALSE,
  is_seasonal_package BOOLEAN       NOT NULL DEFAULT FALSE,
  destination_tag     VARCHAR(120),
  image_url           VARCHAR(500),
  created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS offer_buses (
  id         SERIAL PRIMARY KEY,
  offer_id   INTEGER NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  bus_id     INTEGER NOT NULL REFERENCES buses(id)  ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (offer_id, bus_id)
);

-- 10. bookings
CREATE TABLE IF NOT EXISTS bookings (
  id                      SERIAL PRIMARY KEY,
  booking_code            VARCHAR(30)   NOT NULL UNIQUE,
  user_id                 INTEGER       NOT NULL REFERENCES users(id),
  bus_id                  INTEGER       NOT NULL REFERENCES buses(id),
  offer_id                INTEGER       REFERENCES offers(id),
  customer_name           VARCHAR(120)  NOT NULL,
  mobile_number           VARCHAR(20)   NOT NULL,
  email                   VARCHAR(160)  NOT NULL,
  pickup_location         VARCHAR(200)  NOT NULL DEFAULT 'Sempatti Bus Stand, Dindigul',
  destination             VARCHAR(200)  NOT NULL,
  journey_date            DATE          NOT NULL,
  pickup_time             VARCHAR(20)   NOT NULL,
  return_date             DATE          NOT NULL,
  return_time             VARCHAR(20)   NOT NULL,
  trip_type               VARCHAR(20)   NOT NULL DEFAULT 'One Way' CHECK (trip_type IN ('One Way', 'Round Trip', 'Multiple Days')),
  estimated_distance_km   INTEGER,
  rental_days             INTEGER       NOT NULL CHECK (rental_days >= 1),
  pricing_type_used       VARCHAR(40)   NOT NULL DEFAULT 'one_day',
  passengers_count        INTEGER       NOT NULL CHECK (passengers_count >= 1),
  additional_requirements TEXT,
  has_original_licence    BOOLEAN       NOT NULL DEFAULT TRUE,
  is_driver_below_21      BOOLEAN       NOT NULL DEFAULT FALSE,
  original_price          NUMERIC(10,2) NOT NULL,
  distance_charges        NUMERIC(10,2) NOT NULL DEFAULT 0,
  driver_allowance        NUMERIC(10,2) NOT NULL DEFAULT 0,
  additional_charges      NUMERIC(10,2) NOT NULL DEFAULT 0,
  tax_rate                NUMERIC(5,2)  NOT NULL DEFAULT 0,
  tax_amount              NUMERIC(10,2) NOT NULL DEFAULT 0,
  discount_amount         NUMERIC(10,2) NOT NULL DEFAULT 0,
  offer_price             NUMERIC(10,2) NOT NULL,
  total_rental_price      NUMERIC(10,2) NOT NULL,
  advance_amount          NUMERIC(10,2) NOT NULL DEFAULT 1000,
  security_deposit        NUMERIC(10,2) NOT NULL DEFAULT 2000,
  additional_deposit      NUMERIC(10,2) NOT NULL DEFAULT 0,
  remaining_balance       NUMERIC(10,2) NOT NULL,
  final_payable_amount    NUMERIC(10,2) NOT NULL,
  amount_paid             NUMERIC(10,2) NOT NULL DEFAULT 0,
  booking_status          VARCHAR(30)   NOT NULL DEFAULT 'Pending',
  payment_status          VARCHAR(30)   NOT NULL DEFAULT 'Pending',
  cancellation_reason     TEXT,
  admin_notes             TEXT,
  created_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_bookings_user   ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_bus_dt ON bookings(bus_id, journey_date, return_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status);

-- 11. booking_pricing (Immutable server-calculated pricing breakdown per booking)
CREATE TABLE IF NOT EXISTS booking_pricing (
  id                          SERIAL PRIMARY KEY,
  booking_id                  INTEGER       NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  pricing_label               VARCHAR(120)  NOT NULL DEFAULT 'Standard Rental',
  pricing_type_used           VARCHAR(40)   NOT NULL DEFAULT 'one_day',
  trip_type                   VARCHAR(30)   NOT NULL DEFAULT 'One Way',
  base_rental_price           NUMERIC(10,2) NOT NULL,
  rental_days                 INTEGER       NOT NULL DEFAULT 1,
  included_km                 INTEGER       NOT NULL DEFAULT 250,
  estimated_distance_km       INTEGER,
  extra_km_rate               NUMERIC(10,2) NOT NULL DEFAULT 0,
  distance_charges            NUMERIC(10,2) NOT NULL DEFAULT 0,
  driver_allowance_per_day    NUMERIC(10,2) NOT NULL DEFAULT 0,
  driver_allowance            NUMERIC(10,2) NOT NULL DEFAULT 0,
  additional_charges          NUMERIC(10,2) NOT NULL DEFAULT 0,
  subtotal_before_discount    NUMERIC(10,2) NOT NULL,
  discount_amount             NUMERIC(10,2) NOT NULL DEFAULT 0,
  offer_code                  VARCHAR(40),
  taxable_amount              NUMERIC(10,2) NOT NULL DEFAULT 0,
  tax_rate_percent            NUMERIC(5,2)  NOT NULL DEFAULT 0,
  tax_amount                  NUMERIC(10,2) NOT NULL DEFAULT 0,
  final_total_rental          NUMERIC(10,2) NOT NULL,
  advance_amount              NUMERIC(10,2) NOT NULL DEFAULT 1000,
  security_deposit            NUMERIC(10,2) NOT NULL DEFAULT 2000,
  additional_deposit          NUMERIC(10,2) NOT NULL DEFAULT 0,
  final_payable_with_deposits NUMERIC(10,2) NOT NULL,
  breakdown_json              TEXT,
  created_at                  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 12. payments
CREATE TABLE IF NOT EXISTS payments (
  id                  SERIAL PRIMARY KEY,
  booking_id          INTEGER       NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  user_id             INTEGER       NOT NULL REFERENCES users(id),
  receipt_number      VARCHAR(40)   NOT NULL UNIQUE,
  payment_for         VARCHAR(20)   NOT NULL DEFAULT 'advance',
  amount              NUMERIC(10,2) NOT NULL,
  currency            VARCHAR(10)   NOT NULL DEFAULT 'INR',
  payment_method      VARCHAR(40)   NOT NULL DEFAULT 'Razorpay',
  gateway_order_id    VARCHAR(120),
  gateway_payment_id  VARCHAR(120),
  gateway_signature   VARCHAR(255),
  is_test_mode        BOOLEAN       NOT NULL DEFAULT FALSE,
  status              VARCHAR(20)   NOT NULL DEFAULT 'Pending',
  verification_status VARCHAR(30)   NOT NULL DEFAULT 'Payment Pending',
  transaction_ref     VARCHAR(120),
  screenshot_filename VARCHAR(255),
  screenshot_path     VARCHAR(500),
  rejection_reason    TEXT,
  approved_by         INTEGER,
  approved_by_name    VARCHAR(120),
  approved_at         TIMESTAMPTZ,
  receipt_generated_at TIMESTAMPTZ,
  price_per_day       NUMERIC(10,2),
  rental_days         INTEGER,
  paid_at             TIMESTAMPTZ,
  metadata            TEXT,
  created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_user    ON payments(user_id);

-- 12b. payment_settings (Admin UPI QR Code & instructions)
CREATE TABLE IF NOT EXISTS payment_settings (
  id           SERIAL PRIMARY KEY,
  upi_id       VARCHAR(120) NOT NULL DEFAULT 'shipmantourism@upi',
  account_name VARCHAR(120) NOT NULL DEFAULT 'SHIPMAN TOURISM',
  qr_image_url VARCHAR(500) NOT NULL DEFAULT '/uploads/qr/default-upi-qr.png',
  instructions TEXT         NOT NULL DEFAULT 'Scan the QR Code and complete your payment.',
  updated_by   INTEGER,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 13. booking_status_history
CREATE TABLE IF NOT EXISTS booking_status_history (
  id              SERIAL PRIMARY KEY,
  booking_id      INTEGER      NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  previous_status VARCHAR(40),
  new_status      VARCHAR(40)  NOT NULL,
  changed_by      INTEGER,
  changed_by_role VARCHAR(20),
  changed_by_name VARCHAR(120),
  note            TEXT,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_bsh_booking ON booking_status_history(booking_id);

-- 14. booking_documents, security_deposits, notifications, contact_messages
CREATE TABLE IF NOT EXISTS booking_documents (
  id                  SERIAL PRIMARY KEY,
  booking_id          INTEGER      NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  user_id             INTEGER      NOT NULL REFERENCES users(id),
  document_type       VARCHAR(40)  NOT NULL,
  original_name       VARCHAR(255) NOT NULL,
  stored_filename     VARCHAR(255) NOT NULL UNIQUE,
  mime_type           VARCHAR(100) NOT NULL,
  file_size           INTEGER      NOT NULL,
  storage_path        VARCHAR(500) NOT NULL,
  verification_status VARCHAR(20)  NOT NULL DEFAULT 'Pending',
  rejection_reason    VARCHAR(255),
  verified_by         INTEGER,
  verified_at         TIMESTAMPTZ,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS security_deposits (
  id                 SERIAL PRIMARY KEY,
  booking_id         INTEGER       NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  base_deposit       NUMERIC(10,2) NOT NULL DEFAULT 2000,
  additional_deposit NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_deposit      NUMERIC(10,2) NOT NULL DEFAULT 2000,
  reason             VARCHAR(255),
  deposit_status     VARCHAR(30)   NOT NULL DEFAULT 'Pending',
  refund_amount      NUMERIC(10,2) NOT NULL DEFAULT 0,
  refunded_at        TIMESTAMPTZ,
  notes              TEXT,
  created_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  booking_id INTEGER      REFERENCES bookings(id),
  title      VARCHAR(150) NOT NULL,
  message    TEXT         NOT NULL,
  type       VARCHAR(20)  NOT NULL DEFAULT 'system',
  is_read    BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(120) NOT NULL,
  phone       VARCHAR(20)  NOT NULL,
  email       VARCHAR(160),
  subject     VARCHAR(180) NOT NULL,
  message     TEXT         NOT NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'New',
  admin_reply TEXT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
