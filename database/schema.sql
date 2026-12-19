-- =====================================================================
-- Fluidly - Blood Donation and Request Tracking System
-- MySQL 8.0+ Database Schema (3NF)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS fluidly_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE fluidly_db;

-- Drop views & tables in dependency order for clean re-import
DROP VIEW IF EXISTS v_blood_inventory_summary;
DROP TABLE IF EXISTS password_resets;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS blood_request_events;
DROP TABLE IF EXISTS blood_units;
DROP TABLE IF EXISTS blood_requests;
DROP TABLE IF EXISTS donation_offer_screenings;
DROP TABLE IF EXISTS donation_offers;
DROP TABLE IF EXISTS donations;
DROP TABLE IF EXISTS blood_needs;
DROP TABLE IF EXISTS blood_drives;
DROP TABLE IF EXISTS patients;
DROP TABLE IF EXISTS donors;
DROP TABLE IF EXISTS user_profiles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS blood_banks;
DROP TABLE IF EXISTS blood_type_compatibility;
DROP TABLE IF EXISTS blood_types;

-- ---------------------------------------------------------------------
-- 1. Reference: Blood Types & Compatibility Matrix
-- ---------------------------------------------------------------------
CREATE TABLE blood_types (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(10) NOT NULL UNIQUE,
  label VARCHAR(5) NOT NULL UNIQUE,
  name VARCHAR(30) NOT NULL,
  low_stock_threshold INT UNSIGNED NOT NULL DEFAULT 5
) ENGINE=InnoDB;

CREATE TABLE blood_type_compatibility (
  recipient_blood_type_id INT UNSIGNED NOT NULL,
  donor_blood_type_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (recipient_blood_type_id, donor_blood_type_id),
  CONSTRAINT fk_compat_recipient FOREIGN KEY (recipient_blood_type_id) REFERENCES blood_types(id) ON DELETE CASCADE,
  CONSTRAINT fk_compat_donor FOREIGN KEY (donor_blood_type_id) REFERENCES blood_types(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. Partner Blood Banks / Branches
-- ---------------------------------------------------------------------
CREATE TABLE blood_banks (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  city VARCHAR(80) NOT NULL,
  address VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 7) NOT NULL,
  longitude DECIMAL(10, 7) NOT NULL,
  contact_number VARCHAR(25) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. Authentication Users
--    Supports login by user_code, email, OR phone number.
-- ---------------------------------------------------------------------
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_code VARCHAR(24) NOT NULL UNIQUE,
  role ENUM('admin', 'donor', 'patient') NOT NULL DEFAULT 'patient',
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(191) NULL UNIQUE,
  phone VARCHAR(20) NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  profile_completed TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_user_contact CHECK (email IS NOT NULL OR phone IS NOT NULL)
) ENGINE=InnoDB;

CREATE INDEX idx_users_role ON users(role);

-- ---------------------------------------------------------------------
-- 4. User Profile Details (ProfileSetupPage / ProfilePage)
-- ---------------------------------------------------------------------
CREATE TABLE user_profiles (
  user_id INT UNSIGNED PRIMARY KEY,
  -- Personal details
  first_name VARCHAR(80) NOT NULL DEFAULT '',
  middle_name VARCHAR(80) NULL,
  last_name VARCHAR(80) NOT NULL DEFAULT '',
  suffix VARCHAR(20) NULL,
  birthday DATE NULL,
  age TINYINT UNSIGNED NULL,
  gender ENUM('Male', 'Female', 'Other') NULL,
  blood_type_id INT UNSIGNED NULL,
  civil_status VARCHAR(40) NULL,
  nationality VARCHAR(60) NULL,
  -- Health details
  height_cm DECIMAL(5, 2) NULL,
  weight_kg DECIMAL(5, 2) NULL,
  bmi DECIMAL(4, 1) NULL,
  cleared_to_donate ENUM('Yes', 'No') NULL,
  recent_issues ENUM('Yes', 'No') NULL,
  issue_details TEXT NULL,
  -- Current address
  current_province VARCHAR(100) NULL,
  current_city VARCHAR(100) NULL,
  current_zip VARCHAR(10) NULL,
  current_barangay VARCHAR(100) NULL,
  current_street VARCHAR(200) NULL,
  -- Permanent address
  same_as_current TINYINT(1) NOT NULL DEFAULT 0,
  permanent_province VARCHAR(100) NULL,
  permanent_city VARCHAR(100) NULL,
  permanent_zip VARCHAR(10) NULL,
  permanent_barangay VARCHAR(100) NULL,
  permanent_street VARCHAR(200) NULL,
  -- Contact details
  phone_primary VARCHAR(20) NULL,
  phone_secondary VARCHAR(20) NULL,
  email_primary VARCHAR(191) NULL,
  email_secondary VARCHAR(191) NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profile_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_profile_blood_type FOREIGN KEY (blood_type_id) REFERENCES blood_types(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. Donors (Admin Donor Database + Linked User Accounts)
-- ---------------------------------------------------------------------
CREATE TABLE donors (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  donor_code VARCHAR(24) NOT NULL UNIQUE,
  user_id INT UNSIGNED NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  blood_type_id INT UNSIGNED NOT NULL,
  sex ENUM('Male', 'Female', 'Other') NOT NULL DEFAULT 'Female',
  birthday DATE NULL,
  email VARCHAR(191) NULL,
  contact_number VARCHAR(25) NOT NULL,
  address VARCHAR(255) NULL,
  credits INT UNSIGNED NOT NULL DEFAULT 0,
  total_donations INT UNSIGNED NOT NULL DEFAULT 0,
  last_donation_date DATE NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_donors_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_donors_blood_type FOREIGN KEY (blood_type_id) REFERENCES blood_types(id)
) ENGINE=InnoDB;

CREATE INDEX idx_donors_email ON donors(email);
CREATE INDEX idx_donors_contact ON donors(contact_number);

-- ---------------------------------------------------------------------
-- 6. Patients (Admin Patient Database + Linked User Accounts)
-- ---------------------------------------------------------------------
CREATE TABLE patients (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_code VARCHAR(24) NOT NULL UNIQUE,
  user_id INT UNSIGNED NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  blood_type_id INT UNSIGNED NOT NULL,
  sex ENUM('Male', 'Female', 'Other') NOT NULL DEFAULT 'Female',
  birthday DATE NULL,
  email VARCHAR(191) NULL,
  contact_number VARCHAR(25) NOT NULL,
  address VARCHAR(255) NULL,
  illness_history VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_patients_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_patients_blood_type FOREIGN KEY (blood_type_id) REFERENCES blood_types(id)
) ENGINE=InnoDB;

CREATE INDEX idx_patients_email ON patients(email);
CREATE INDEX idx_patients_contact ON patients(contact_number);

-- ---------------------------------------------------------------------
-- 7. Nearby Blood Drives (Donor Dashboard)
-- ---------------------------------------------------------------------
CREATE TABLE blood_drives (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  blood_bank_id INT UNSIGNED NULL,
  place VARCHAR(200) NOT NULL,
  drive_date DATE NOT NULL,
  time_range VARCHAR(60) NOT NULL,
  slots_left INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_drives_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_drives_date ON blood_drives(drive_date);

-- ---------------------------------------------------------------------
-- 8. Open Blood Needs (Donate Page)
-- ---------------------------------------------------------------------
CREATE TABLE blood_needs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kind ENUM('Blood bank', 'Individual') NOT NULL DEFAULT 'Blood bank',
  blood_bank_id INT UNSIGNED NULL,
  name VARCHAR(150) NOT NULL,
  blood_type_id INT UNSIGNED NOT NULL,
  pints INT UNSIGNED NOT NULL DEFAULT 1,
  urgency ENUM('Routine', 'Urgent', 'Emergency') NOT NULL DEFAULT 'Routine',
  area VARCHAR(120) NOT NULL,
  status ENUM('Open', 'Fulfilled', 'Closed') NOT NULL DEFAULT 'Open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_needs_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id) ON DELETE SET NULL,
  CONSTRAINT fk_needs_blood_type FOREIGN KEY (blood_type_id) REFERENCES blood_types(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 9. Donation Records (Admin Donation Record + Donor History)
-- ---------------------------------------------------------------------
CREATE TABLE donations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  donation_code VARCHAR(24) NOT NULL UNIQUE,
  donor_id INT UNSIGNED NOT NULL,
  blood_type_id INT UNSIGNED NOT NULL,
  blood_bank_id INT UNSIGNED NOT NULL,
  donation_date DATE NOT NULL,
  units INT UNSIGNED NOT NULL DEFAULT 1,
  status ENUM('scheduled', 'completed', 'cancelled') NOT NULL DEFAULT 'completed',
  recorded_by_user_id INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_donations_donor FOREIGN KEY (donor_id) REFERENCES donors(id) ON DELETE CASCADE,
  CONSTRAINT fk_donations_blood_type FOREIGN KEY (blood_type_id) REFERENCES blood_types(id),
  CONSTRAINT fk_donations_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id),
  CONSTRAINT fk_donations_recorder FOREIGN KEY (recorded_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_donation_units CHECK (units BETWEEN 1 AND 5)
) ENGINE=InnoDB;

CREATE INDEX idx_donations_date ON donations(donation_date);
CREATE INDEX idx_donations_donor ON donations(donor_id);

-- ---------------------------------------------------------------------
-- 10. Donation Offers (Donate Page Form Submissions)
-- ---------------------------------------------------------------------
CREATE TABLE donation_offers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  offer_code VARCHAR(24) NOT NULL UNIQUE,
  user_id INT UNSIGNED NOT NULL,
  blood_need_id INT UNSIGNED NULL,
  last_name VARCHAR(80) NOT NULL,
  first_name VARCHAR(80) NOT NULL,
  middle_name VARCHAR(80) NULL,
  birth_date DATE NOT NULL,
  sex ENUM('Female', 'Male', 'Other') NOT NULL,
  civil_status VARCHAR(40) NOT NULL,
  address VARCHAR(255) NOT NULL,
  contact_number VARCHAR(25) NOT NULL,
  email VARCHAR(191) NULL,
  occupation VARCHAR(100) NOT NULL,
  id_type VARCHAR(80) NOT NULL,
  id_number VARCHAR(80) NOT NULL,
  last_donation_date DATE NULL,
  past_count INT UNSIGNED NOT NULL DEFAULT 0,
  preferred_date DATE NOT NULL,
  guardian_consent TINYINT(1) NOT NULL DEFAULT 0,
  sleep_hours DECIMAL(4, 1) NULL,
  medical_cleared_declared TINYINT(1) NOT NULL DEFAULT 0,
  truthful_consent TINYINT(1) NOT NULL DEFAULT 1,
  collection_consent TINYINT(1) NOT NULL DEFAULT 1,
  status ENUM('Pending', 'Approved', 'Deferred', 'Completed') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_offers_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_offers_need FOREIGN KEY (blood_need_id) REFERENCES blood_needs(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE donation_offer_screenings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  offer_id INT UNSIGNED NOT NULL,
  question_text VARCHAR(255) NOT NULL,
  answer ENUM('Yes', 'No') NOT NULL,
  CONSTRAINT fk_screening_offer FOREIGN KEY (offer_id) REFERENCES donation_offers(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 11. Blood Requests (Request Form + Admin Patient Requests)
-- ---------------------------------------------------------------------
CREATE TABLE blood_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_code VARCHAR(24) NOT NULL UNIQUE,
  patient_id INT UNSIGNED NULL,
  requested_by_user_id INT UNSIGNED NULL,
  request_for ENUM('Myself', 'Someone else') NOT NULL DEFAULT 'Myself',
  patient_name VARCHAR(150) NOT NULL,
  birth_date DATE NULL,
  age TINYINT UNSIGNED NULL,
  sex ENUM('Female', 'Male', 'Other') NULL,
  patient_blood_type VARCHAR(15) NULL,
  contact_number VARCHAR(25) NULL,
  email VARCHAR(191) NULL,
  address VARCHAR(255) NULL,
  blood_type_id INT UNSIGNED NOT NULL,
  fulfilled_blood_type_id INT UNSIGNED NULL,
  component ENUM('Whole blood', 'Packed red cells', 'Platelets', 'Fresh frozen plasma') NOT NULL DEFAULT 'Whole blood',
  units INT UNSIGNED NOT NULL DEFAULT 1,
  units_received INT UNSIGNED NOT NULL DEFAULT 0,
  urgency ENUM('Routine', 'Urgent', 'Emergency') NOT NULL DEFAULT 'Routine',
  date_needed DATE NULL,
  hospital VARCHAR(160) NULL,
  physician VARCHAR(150) NULL,
  blood_bank_id INT UNSIGNED NULL,
  reason TEXT NULL,
  payment_category VARCHAR(80) NULL,
  payment_method VARCHAR(80) NULL,
  credits_used INT UNSIGNED NOT NULL DEFAULT 0,
  status ENUM('Pending', 'Approved', 'Processing', 'Fulfilled', 'Cancelled') NOT NULL DEFAULT 'Pending',
  requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_requests_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE SET NULL,
  CONSTRAINT fk_requests_user FOREIGN KEY (requested_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_requests_blood_type FOREIGN KEY (blood_type_id) REFERENCES blood_types(id),
  CONSTRAINT fk_requests_fulfilled_bt FOREIGN KEY (fulfilled_blood_type_id) REFERENCES blood_types(id) ON DELETE SET NULL,
  CONSTRAINT fk_requests_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id) ON DELETE SET NULL,
  CONSTRAINT chk_request_units CHECK (units BETWEEN 1 AND 20)
) ENGINE=InnoDB;

CREATE INDEX idx_requests_status ON blood_requests(status);
CREATE INDEX idx_requests_user ON blood_requests(requested_by_user_id);
CREATE INDEX idx_requests_date ON blood_requests(requested_at);

-- ---------------------------------------------------------------------
-- 12. Blood Request Status Events (Tracker Timeline)
-- ---------------------------------------------------------------------
CREATE TABLE blood_request_events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_id INT UNSIGNED NOT NULL,
  stage_index TINYINT UNSIGNED NOT NULL,
  stage_label VARCHAR(40) NOT NULL,
  note VARCHAR(255) NULL,
  actor_user_id INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE CASCADE,
  CONSTRAINT fk_events_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_events_request ON blood_request_events(request_id);

-- ---------------------------------------------------------------------
-- 13. Individual Blood Units (Bags)
-- ---------------------------------------------------------------------
CREATE TABLE blood_units (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  bag_number VARCHAR(24) NOT NULL UNIQUE,
  blood_type_id INT UNSIGNED NOT NULL,
  donation_id INT UNSIGNED NULL,
  blood_bank_id INT UNSIGNED NULL,
  collected_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  status ENUM('Available', 'Pending', 'Reserved', 'Expired', 'Released') NOT NULL DEFAULT 'Available',
  request_id INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_units_blood_type FOREIGN KEY (blood_type_id) REFERENCES blood_types(id),
  CONSTRAINT fk_units_donation FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE SET NULL,
  CONSTRAINT fk_units_bank FOREIGN KEY (blood_bank_id) REFERENCES blood_banks(id) ON DELETE SET NULL,
  CONSTRAINT fk_units_request FOREIGN KEY (request_id) REFERENCES blood_requests(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_units_type_status ON blood_units(blood_type_id, status);
CREATE INDEX idx_units_expiry ON blood_units(expiry_date);

-- ---------------------------------------------------------------------
-- 14. Contact Messages
-- ---------------------------------------------------------------------
CREATE TABLE contact_messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(191) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 15. Password Reset Tokens
-- ---------------------------------------------------------------------
CREATE TABLE password_resets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  token_hash VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_resets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- View: Blood Inventory Summary (always in sync with blood_units)
-- ---------------------------------------------------------------------
CREATE VIEW v_blood_inventory_summary AS
SELECT
  bt.id AS blood_type_id,
  bt.slug AS id,
  bt.label,
  bt.name,
  bt.low_stock_threshold,
  COALESCE(SUM(CASE WHEN bu.status = 'Available' THEN 1 ELSE 0 END), 0) AS available,
  COALESCE(SUM(CASE WHEN bu.status = 'Reserved' THEN 1 ELSE 0 END), 0) AS reserved,
  COALESCE(SUM(CASE WHEN bu.status = 'Available' AND bu.expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 1 ELSE 0 END), 0) AS expiring_soon,
  COALESCE(SUM(CASE WHEN bu.status = 'Expired' OR (bu.status IN ('Available', 'Pending') AND bu.expiry_date < CURDATE()) THEN 1 ELSE 0 END), 0) AS expired
FROM blood_types bt
LEFT JOIN blood_units bu ON bu.blood_type_id = bt.id
GROUP BY bt.id, bt.slug, bt.label, bt.name, bt.low_stock_threshold
ORDER BY bt.id;
