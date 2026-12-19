-- =====================================================================
-- Fluidly - Seed Data (MySQL 8.0+)
-- Demo Accounts:
--   Admin:   AD111222333 | admin@fluidly.ph             | 09170000001 | Fluidly@2026
--   Donor:   DR-2001     | dilucragvindr31@gmail.com    | 09171234567 | Donor@2026
--   Patient: PT-4001     | kaeya.alberich31@example.com | 09187654321 | Patient@2026
-- =====================================================================

USE fluidly_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE password_resets;
TRUNCATE TABLE contact_messages;
TRUNCATE TABLE blood_request_events;
TRUNCATE TABLE blood_units;
TRUNCATE TABLE blood_requests;
TRUNCATE TABLE donation_offer_screenings;
TRUNCATE TABLE donation_offers;
TRUNCATE TABLE donations;
TRUNCATE TABLE blood_needs;
TRUNCATE TABLE blood_drives;
TRUNCATE TABLE patients;
TRUNCATE TABLE donors;
TRUNCATE TABLE user_profiles;
TRUNCATE TABLE users;
TRUNCATE TABLE blood_banks;
TRUNCATE TABLE blood_type_compatibility;
TRUNCATE TABLE blood_types;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Blood Types
INSERT INTO blood_types (id, slug, label, name, low_stock_threshold) VALUES
  (1, 'a-pos',  'A+',  'A Positive',  5),
  (2, 'a-neg',  'A-',  'A Negative',  5),
  (3, 'b-pos',  'B+',  'B Positive',  5),
  (4, 'b-neg',  'B-',  'B Negative',  5),
  (5, 'o-pos',  'O+',  'O Positive',  5),
  (6, 'o-neg',  'O-',  'O Negative',  5),
  (7, 'ab-pos', 'AB+', 'AB Positive', 5),
  (8, 'ab-neg', 'AB-', 'AB Negative', 5);

-- 2. Blood Type Compatibility (recipient -> compatible donors)
INSERT INTO blood_type_compatibility (recipient_blood_type_id, donor_blood_type_id) VALUES
  (1, 1), (1, 2), (1, 5), (1, 6),                         -- A+
  (2, 2), (2, 6),                                         -- A-
  (3, 3), (3, 4), (3, 5), (3, 6),                         -- B+
  (4, 4), (4, 6),                                         -- B-
  (5, 5), (5, 6),                                         -- O+
  (6, 6),                                                 -- O-
  (7, 1), (7, 2), (7, 3), (7, 4), (7, 5), (7, 6), (7, 7), (7, 8), -- AB+
  (8, 2), (8, 4), (8, 6), (8, 8);                         -- AB-

-- 3. Partner Blood Banks / Branches
INSERT INTO blood_banks (id, name, city, address, latitude, longitude, contact_number) VALUES
  (1, 'Sta. Mesa Branch',              'Manila',      'Anonas St., Sta. Mesa, Manila',          14.5995000, 121.0108000, '09171000001'),
  (2, 'Navotas Branch',                'Navotas',     'M. Naval St., Navotas City',             14.6667000, 120.9417000, '09171000002'),
  (3, 'Quezon City Blood Bank',        'Quezon City', 'Elliptical Rd., Diliman, Quezon City',   14.6507000, 121.0495000, '09171000003'),
  (4, 'Diliman Campus Blood Bank',     'Quezon City', 'University Ave., Diliman, Quezon City',  14.6538000, 121.0685000, '09171000004'),
  (5, 'Metro Manila Blood Center',     'Manila',      'Padre Faura St., Ermita, Manila',        14.5819000, 120.9842000, '09171000005'),
  (6, 'Makati Community Blood Center', 'Makati',      'Ayala Ave., Makati City',                14.5547000, 121.0244000, '09171000006');

-- 4. Users (bcrypt hashes generated with cost=10)
INSERT INTO users (id, user_code, role, full_name, email, phone, password_hash, is_active, profile_completed) VALUES
  (1, 'AD111222333', 'admin',   'Juan Dela Cruz', 'admin@fluidly.ph',             '09170000001', '$2a$10$6WQ7eCTZkt2x5zYPuQAoluTcgaKyzWFnnplhA8Ce0yBj6nrgScCDC', 1, 1),
  (2, 'DR-2001',     'donor',   'Diluc Ragvindr', 'dilucragvindr31@gmail.com',    '09171234567', '$2a$10$e1lMhZ6c3hC1A2dQIPCeseyKguGKKSzlrYlOSMETqF3ZS1.R0PEDu', 1, 1),
  (3, 'PT-4001',     'patient', 'Kaeya Alberich', 'kaeya.alberich31@example.com', '09187654321', '$2a$10$UUzZZVHusBcXTmWTNMHDKu5cU8yiKT0J8/QmEnY40MjRPOXEo0UqK', 1, 1);

-- 5. User Profiles
INSERT INTO user_profiles (
  user_id, first_name, last_name, birthday, age, gender, blood_type_id,
  civil_status, nationality, height_cm, weight_kg, bmi,
  cleared_to_donate, recent_issues,
  current_province, current_city, current_zip, current_barangay, current_street,
  same_as_current,
  permanent_province, permanent_city, permanent_zip, permanent_barangay, permanent_street,
  phone_primary, email_primary
) VALUES
  (1, 'Juan', 'Dela Cruz', '1990-05-14', 36, 'Male', 5, 'Single', 'Filipino', 172.0, 68.0, 23.0, 'Yes', 'No',
      'Metro Manila', 'Manila', '1016', 'Barangay 630', 'Sta. Mesa St.', 1,
      'Metro Manila', 'Manila', '1016', 'Barangay 630', 'Sta. Mesa St.',
      '09170000001', 'admin@fluidly.ph'),
  (2, 'Diluc', 'Ragvindr', '1999-04-30', 27, 'Male', 1, 'Single', 'Filipino', 182.0, 75.0, 22.6, 'Yes', 'No',
      'Metro Manila', 'Quezon City', '1101', 'Central', 'Commonwealth Ave.', 1,
      'Metro Manila', 'Quezon City', '1101', 'Central', 'Commonwealth Ave.',
      '09171234567', 'dilucragvindr31@gmail.com'),
  (3, 'Kaeya', 'Alberich', '1998-11-30', 28, 'Male', 1, 'Single', 'Filipino', 180.0, 72.0, 22.2, 'No', 'No',
      'Metro Manila', 'Quezon City', '1108', 'Diliman', 'Katipunan Ave.', 1,
      'Metro Manila', 'Quezon City', '1108', 'Diliman', 'Katipunan Ave.',
      '09187654321', 'kaeya.alberich31@example.com');

-- 6. Donors
INSERT INTO donors (id, donor_code, user_id, full_name, blood_type_id, sex, birthday, email, contact_number, address, credits, total_donations, last_donation_date, is_active) VALUES
  (1,  'DR-2001', 2,    'Diluc Ragvindr', 1, 'Male',   '1999-04-30', 'dilucragvindr31@gmail.com', '09171234567', 'Quezon City, Metro Manila', 220, 4, DATE_SUB(CURDATE(), INTERVAL 48 DAY),  1),
  (2,  'DR-2002', NULL, 'Maria Clara',    2, 'Female', '2000-02-12', 'maria.clara@gmail.com',     '09172223331', 'Sta. Mesa, Manila',          60, 3, DATE_SUB(CURDATE(), INTERVAL 20 DAY),  1),
  (3,  'DR-2003', NULL, 'Juan Luna',      3, 'Male',   '1997-10-23', 'juan.luna@gmail.com',       '09172223332', 'Navotas City',               40, 2, DATE_SUB(CURDATE(), INTERVAL 35 DAY),  1),
  (4,  'DR-2004', NULL, 'Ana Reyes',      4, 'Female', '2001-07-08', 'ana.reyes@gmail.com',       '09172223333', 'Quezon City',                20, 1, DATE_SUB(CURDATE(), INTERVAL 60 DAY),  1),
  (5,  'DR-2005', NULL, 'Pedro Santos',   5, 'Male',   '1995-03-19', 'pedro.santos@gmail.com',    '09172223334', 'Makati City',               120, 5, DATE_SUB(CURDATE(), INTERVAL 12 DAY),  1),
  (6,  'DR-2006', NULL, 'Liza Cruz',      6, 'Female', '1999-09-01', 'liza.cruz@gmail.com',       '09172223335', 'Ermita, Manila',             80, 4, DATE_SUB(CURDATE(), INTERVAL 28 DAY),  1),
  (7,  'DR-2007', NULL, 'Mark Garcia',    7, 'Male',   '1996-01-15', 'mark.garcia@gmail.com',     '09172223336', 'Diliman, Quezon City',       40, 2, DATE_SUB(CURDATE(), INTERVAL 40 DAY),  1),
  (8,  'DR-2008', NULL, 'Rosa Lim',       8, 'Female', '2002-06-22', 'rosa.lim@gmail.com',        '09172223337', 'Sta. Mesa, Manila',          20, 1, DATE_SUB(CURDATE(), INTERVAL 90 DAY),  1),
  (9,  'DR-2009', NULL, 'Carlo Mendoza',  1, 'Male',   '1998-12-02', 'carlo.mendoza@gmail.com',   '09172223338', 'Makati City',                60, 3, DATE_SUB(CURDATE(), INTERVAL 14 DAY),  1),
  (10, 'DR-2010', NULL, 'Bea Navarro',    5, 'Female', '2000-08-14', 'bea.navarro@gmail.com',     '09172223339', 'Quezon City',                80, 3, DATE_SUB(CURDATE(), INTERVAL 7 DAY),   1);

-- 7. Patients
INSERT INTO patients (id, patient_code, user_id, full_name, blood_type_id, sex, birthday, email, contact_number, address, illness_history) VALUES
  (1, 'PT-4001', 3,    'Kaeya Alberich', 1, 'Male',   '1998-11-30', 'kaeya.alberich31@example.com', '09187654321', 'Diliman, Quezon City', 'Anemia monitoring'),
  (2, 'PT-4002', NULL, 'Rico Ramos',     5, 'Male',   '1992-04-04', 'rico.ramos@gmail.com',         '09181112221', 'Sta. Mesa, Manila',    'Post-surgery recovery'),
  (3, 'PT-4003', NULL, 'Gina Flores',    3, 'Female', '1989-11-11', 'gina.flores@gmail.com',        '09181112222', 'Navotas City',         'Dengue recovery'),
  (4, 'PT-4004', NULL, 'Paolo Tan',      6, 'Male',   '1985-06-21', 'paolo.tan@gmail.com',          '09181112223', 'Makati City',          'Emergency transfusion'),
  (5, 'PT-4005', NULL, 'Nina Castro',    7, 'Female', '2001-03-09', 'nina.castro@gmail.com',        '09181112224', 'Quezon City',          'Thalassemia care'),
  (6, 'PT-4006', NULL, 'Leo Aquino',     2, 'Male',   '1994-09-17', 'leo.aquino@gmail.com',         '09181112225', 'Ermita, Manila',       'Orthopedic procedure');

-- 8. Upcoming Blood Drives (relative to CURDATE so they remain active)
INSERT INTO blood_drives (title, blood_bank_id, place, drive_date, time_range, slots_left) VALUES
  ('Barangay Blood Drive',  3, 'Community Center, Quezon City', DATE_ADD(CURDATE(), INTERVAL 1 DAY),  '8:00 AM - 3:00 PM',  24),
  ('New Year Donation Day', 3, 'City Hall Grounds, Quezon City', DATE_ADD(CURDATE(), INTERVAL 20 DAY), '9:00 AM - 4:00 PM',  40),
  ('Campus Blood Drive',    4, 'University Gymnasium, Diliman',  DATE_ADD(CURDATE(), INTERVAL 34 DAY), '8:00 AM - 12:00 PM', 15);

-- 9. Open Blood Needs (Donate Page)
INSERT INTO blood_needs (id, kind, blood_bank_id, name, blood_type_id, pints, urgency, area, status) VALUES
  (1, 'Blood bank', 3,    'Quezon City Blood Bank',    1, 8, 'Urgent',    'Quezon City', 'Open'),
  (2, 'Individual', NULL, 'Patient M. R.',             7, 2, 'Emergency', 'Diliman',     'Open'),
  (3, 'Blood bank', 5,    'Metro Manila Blood Center', 6, 5, 'Routine',   'Manila',      'Open'),
  (4, 'Individual', NULL, 'Patient J. S.',             3, 1, 'Urgent',    'Makati',      'Open');

-- 10. Donations
INSERT INTO donations (id, donation_code, donor_id, blood_type_id, blood_bank_id, donation_date, units, status, recorded_by_user_id) VALUES
  (1,  'DN-1001', 1,  1, 3, DATE_ADD(CURDATE(), INTERVAL 44 DAY),  1, 'scheduled', 1),
  (2,  'DN-1002', 1,  1, 3, DATE_SUB(CURDATE(), INTERVAL 48 DAY),  1, 'completed', 1),
  (3,  'DN-1003', 1,  1, 5, DATE_SUB(CURDATE(), INTERVAL 157 DAY), 1, 'completed', 1),
  (4,  'DN-1004', 1,  1, 3, DATE_SUB(CURDATE(), INTERVAL 274 DAY), 1, 'completed', 1),
  (5,  'DN-1005', 1,  1, 6, DATE_SUB(CURDATE(), INTERVAL 404 DAY), 1, 'completed', 1),
  (6,  'DN-1006', 2,  2, 1, DATE_SUB(CURDATE(), INTERVAL 20 DAY),  1, 'completed', 1),
  (7,  'DN-1007', 3,  3, 2, DATE_SUB(CURDATE(), INTERVAL 10 DAY),  1, 'completed', 1),
  (8,  'DN-1008', 4,  4, 3, DATE_SUB(CURDATE(), INTERVAL 60 DAY),  1, 'completed', 1),
  (9,  'DN-1009', 5,  5, 6, DATE_SUB(CURDATE(), INTERVAL 5 DAY),   2, 'completed', 1),
  (10, 'DN-1010', 6,  6, 5, DATE_SUB(CURDATE(), INTERVAL 28 DAY),  1, 'completed', 1),
  (11, 'DN-1011', 7,  7, 4, DATE_SUB(CURDATE(), INTERVAL 14 DAY),  1, 'completed', 1),
  (12, 'DN-1012', 8,  8, 1, DATE_SUB(CURDATE(), INTERVAL 90 DAY),  1, 'completed', 1),
  (13, 'DN-1013', 9,  1, 6, DATE_SUB(CURDATE(), INTERVAL 4 DAY),   2, 'completed', 1),
  (14, 'DN-1014', 10, 5, 3, DATE_SUB(CURDATE(), INTERVAL 2 DAY),   2, 'completed', 1);

-- 11. Blood Units (Bags)
--     Counts designed to showcase healthy stock, expiring soon, expired, reserved, AND low stock (B- = 3, AB- = 2)
INSERT INTO blood_units (bag_number, blood_type_id, donation_id, blood_bank_id, collected_date, expiry_date, status) VALUES
  -- A+ (8 Available incl. 2 expiring soon, 2 Reserved, 1 Expired)
  ('BG-1101', 1, 2,  3, DATE_SUB(CURDATE(), INTERVAL 5 DAY),  DATE_ADD(CURDATE(), INTERVAL 37 DAY), 'Available'),
  ('BG-1102', 1, 13, 6, DATE_SUB(CURDATE(), INTERVAL 4 DAY),  DATE_ADD(CURDATE(), INTERVAL 38 DAY), 'Available'),
  ('BG-1103', 1, 13, 6, DATE_SUB(CURDATE(), INTERVAL 4 DAY),  DATE_ADD(CURDATE(), INTERVAL 38 DAY), 'Available'),
  ('BG-1104', 1, 2,  3, DATE_SUB(CURDATE(), INTERVAL 9 DAY),  DATE_ADD(CURDATE(), INTERVAL 33 DAY), 'Available'),
  ('BG-1105', 1, 2,  3, DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'Available'),
  ('BG-1106', 1, 2,  3, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_ADD(CURDATE(), INTERVAL 27 DAY), 'Available'),
  ('BG-1107', 1, 3,  5, DATE_SUB(CURDATE(), INTERVAL 38 DAY), DATE_ADD(CURDATE(), INTERVAL 4 DAY),  'Available'),
  ('BG-1108', 1, 3,  5, DATE_SUB(CURDATE(), INTERVAL 36 DAY), DATE_ADD(CURDATE(), INTERVAL 6 DAY),  'Available'),
  ('BG-1109', 1, 4,  3, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_ADD(CURDATE(), INTERVAL 24 DAY), 'Reserved'),
  ('BG-1110', 1, 4,  3, DATE_SUB(CURDATE(), INTERVAL 19 DAY), DATE_ADD(CURDATE(), INTERVAL 23 DAY), 'Reserved'),
  ('BG-1111', 1, 5,  6, DATE_SUB(CURDATE(), INTERVAL 50 DAY), DATE_SUB(CURDATE(), INTERVAL 8 DAY),  'Expired'),
  -- A- (6 Available, 1 Reserved)
  ('BG-2101', 2, 6, 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY),  DATE_ADD(CURDATE(), INTERVAL 37 DAY), 'Available'),
  ('BG-2102', 2, 6, 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY),  DATE_ADD(CURDATE(), INTERVAL 34 DAY), 'Available'),
  ('BG-2103', 2, 6, 1, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 32 DAY), 'Available'),
  ('BG-2104', 2, 6, 1, DATE_SUB(CURDATE(), INTERVAL 14 DAY), DATE_ADD(CURDATE(), INTERVAL 28 DAY), 'Available'),
  ('BG-2105', 2, 6, 1, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_ADD(CURDATE(), INTERVAL 24 DAY), 'Available'),
  ('BG-2106', 2, 6, 1, DATE_SUB(CURDATE(), INTERVAL 37 DAY), DATE_ADD(CURDATE(), INTERVAL 5 DAY),  'Available'),
  ('BG-2107', 2, 6, 1, DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'Reserved'),
  -- B+ (7 Available, 1 Reserved)
  ('BG-3101', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 6 DAY),  DATE_ADD(CURDATE(), INTERVAL 36 DAY), 'Available'),
  ('BG-3102', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 7 DAY),  DATE_ADD(CURDATE(), INTERVAL 35 DAY), 'Available'),
  ('BG-3103', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 9 DAY),  DATE_ADD(CURDATE(), INTERVAL 33 DAY), 'Available'),
  ('BG-3104', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 11 DAY), DATE_ADD(CURDATE(), INTERVAL 31 DAY), 'Available'),
  ('BG-3105', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 14 DAY), DATE_ADD(CURDATE(), INTERVAL 28 DAY), 'Available'),
  ('BG-3106', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 17 DAY), DATE_ADD(CURDATE(), INTERVAL 25 DAY), 'Available'),
  ('BG-3107', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_ADD(CURDATE(), INTERVAL 22 DAY), 'Available'),
  ('BG-3108', 3, 7, 2, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_ADD(CURDATE(), INTERVAL 27 DAY), 'Reserved'),
  -- B- (3 Available -> LOW STOCK ALERT)
  ('BG-4101', 4, 8, 3, DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'Available'),
  ('BG-4102', 4, 8, 3, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_ADD(CURDATE(), INTERVAL 27 DAY), 'Available'),
  ('BG-4103', 4, 8, 3, DATE_SUB(CURDATE(), INTERVAL 39 DAY), DATE_ADD(CURDATE(), INTERVAL 3 DAY),  'Available'),
  -- O+ (12 Available, 2 Reserved, 1 Expired)
  ('BG-5101', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 2 DAY),  DATE_ADD(CURDATE(), INTERVAL 40 DAY), 'Available'),
  ('BG-5102', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 3 DAY),  DATE_ADD(CURDATE(), INTERVAL 39 DAY), 'Available'),
  ('BG-5103', 5, 14, 3, DATE_SUB(CURDATE(), INTERVAL 2 DAY),  DATE_ADD(CURDATE(), INTERVAL 40 DAY), 'Available'),
  ('BG-5104', 5, 14, 3, DATE_SUB(CURDATE(), INTERVAL 2 DAY),  DATE_ADD(CURDATE(), INTERVAL 40 DAY), 'Available'),
  ('BG-5105', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 6 DAY),  DATE_ADD(CURDATE(), INTERVAL 36 DAY), 'Available'),
  ('BG-5106', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 7 DAY),  DATE_ADD(CURDATE(), INTERVAL 35 DAY), 'Available'),
  ('BG-5107', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 8 DAY),  DATE_ADD(CURDATE(), INTERVAL 34 DAY), 'Available'),
  ('BG-5108', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 9 DAY),  DATE_ADD(CURDATE(), INTERVAL 33 DAY), 'Available'),
  ('BG-5109', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 32 DAY), 'Available'),
  ('BG-5110', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'Available'),
  ('BG-5111', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_ADD(CURDATE(), INTERVAL 27 DAY), 'Available'),
  ('BG-5112', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 38 DAY), DATE_ADD(CURDATE(), INTERVAL 4 DAY),  'Available'),
  ('BG-5113', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 16 DAY), DATE_ADD(CURDATE(), INTERVAL 26 DAY), 'Reserved'),
  ('BG-5114', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_ADD(CURDATE(), INTERVAL 24 DAY), 'Reserved'),
  ('BG-5115', 5, 9,  6, DATE_SUB(CURDATE(), INTERVAL 55 DAY), DATE_SUB(CURDATE(), INTERVAL 13 DAY), 'Expired'),
  -- O- (6 Available, 1 Reserved)
  ('BG-6101', 6, 10, 5, DATE_SUB(CURDATE(), INTERVAL 4 DAY),  DATE_ADD(CURDATE(), INTERVAL 38 DAY), 'Available'),
  ('BG-6102', 6, 10, 5, DATE_SUB(CURDATE(), INTERVAL 8 DAY),  DATE_ADD(CURDATE(), INTERVAL 34 DAY), 'Available'),
  ('BG-6103', 6, 10, 5, DATE_SUB(CURDATE(), INTERVAL 11 DAY), DATE_ADD(CURDATE(), INTERVAL 31 DAY), 'Available'),
  ('BG-6104', 6, 10, 5, DATE_SUB(CURDATE(), INTERVAL 14 DAY), DATE_ADD(CURDATE(), INTERVAL 28 DAY), 'Available'),
  ('BG-6105', 6, 10, 5, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_ADD(CURDATE(), INTERVAL 24 DAY), 'Available'),
  ('BG-6106', 6, 10, 5, DATE_SUB(CURDATE(), INTERVAL 21 DAY), DATE_ADD(CURDATE(), INTERVAL 21 DAY), 'Available'),
  ('BG-6107', 6, 10, 5, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_ADD(CURDATE(), INTERVAL 27 DAY), 'Reserved'),
  -- AB+ (7 Available, 1 Reserved)
  ('BG-7101', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 3 DAY),  DATE_ADD(CURDATE(), INTERVAL 39 DAY), 'Available'),
  ('BG-7102', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 6 DAY),  DATE_ADD(CURDATE(), INTERVAL 36 DAY), 'Available'),
  ('BG-7103', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 9 DAY),  DATE_ADD(CURDATE(), INTERVAL 33 DAY), 'Available'),
  ('BG-7104', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 12 DAY), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 'Available'),
  ('BG-7105', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 15 DAY), DATE_ADD(CURDATE(), INTERVAL 27 DAY), 'Available'),
  ('BG-7106', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 18 DAY), DATE_ADD(CURDATE(), INTERVAL 24 DAY), 'Available'),
  ('BG-7107', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 22 DAY), DATE_ADD(CURDATE(), INTERVAL 20 DAY), 'Available'),
  ('BG-7108', 7, 11, 4, DATE_SUB(CURDATE(), INTERVAL 16 DAY), DATE_ADD(CURDATE(), INTERVAL 26 DAY), 'Reserved'),
  -- AB- (2 Available -> LOW STOCK ALERT)
  ('BG-8101', 8, 12, 1, DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 32 DAY), 'Available'),
  ('BG-8102', 8, 12, 1, DATE_SUB(CURDATE(), INTERVAL 20 DAY), DATE_ADD(CURDATE(), INTERVAL 22 DAY), 'Available');

-- 12. Blood Requests
INSERT INTO blood_requests (
  id, request_code, patient_id, requested_by_user_id, request_for,
  patient_name, birth_date, age, sex, patient_blood_type, contact_number, email, address,
  blood_type_id, fulfilled_blood_type_id, component, units, units_received, urgency,
  date_needed, hospital, physician, blood_bank_id, reason, payment_category, payment_method, status, requested_at
) VALUES
  (1, 'RQ-5001', 1, 3,    'Myself', 'Kaeya Alberich', '1998-11-30', 28, 'Male',   'A+', '09187654321', 'kaeya.alberich31@example.com', 'Diliman, Quezon City',
      1, NULL, 'Whole blood', 2, 0, 'Urgent',    DATE_ADD(CURDATE(), INTERVAL 2 DAY),  'Philippine Heart Center', 'Dr. Albedo', 3, 'Scheduled transfusion', 'Individual', 'GCash', 'Pending',    NOW()),
  (2, 'RQ-5002', 2, NULL, 'Myself', 'Rico Ramos',     '1992-04-04', 34, 'Male',   'O+', '09181112221', 'rico.ramos@gmail.com',         'Sta. Mesa, Manila',
      5, NULL, 'Packed red cells', 2, 0, 'Routine', DATE_ADD(CURDATE(), INTERVAL 5 DAY), 'UST Hospital', 'Dr. Reyes', 1, 'Post-surgery recovery', 'Individual', 'Maya', 'Processing', DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (3, 'RQ-5003', 3, NULL, 'Myself', 'Gina Flores',    '1989-11-11', 37, 'Female', 'B+', '09181112222', 'gina.flores@gmail.com',        'Navotas City',
      3, 3,    'Platelets', 1, 1, 'Urgent', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'St. Luke\'s QC', 'Dr. Santos', 2, 'Dengue thrombocytopenia', 'Organization', 'Hospital', 'Approved', DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (4, 'RQ-5004', 1, 3,    'Myself', 'Kaeya Alberich', '1998-11-30', 28, 'Male',   'A+', '09187654321', 'kaeya.alberich31@example.com', 'Diliman, Quezon City',
      1, 1,    'Whole blood', 1, 1, 'Routine', DATE_SUB(CURDATE(), INTERVAL 48 DAY), 'Philippine Heart Center', 'Dr. Albedo', 3, 'Anemia support', 'Individual', 'GCash', 'Fulfilled', DATE_SUB(NOW(), INTERVAL 48 DAY)),
  (5, 'RQ-5005', 1, 3,    'Myself', 'Kaeya Alberich', '1998-11-30', 28, 'Male',   'A+', '09187654321', 'kaeya.alberich31@example.com', 'Diliman, Quezon City',
      2, 2,    'Whole blood', 2, 2, 'Urgent', DATE_SUB(CURDATE(), INTERVAL 220 DAY), 'Metro Manila Medical Center', 'Dr. Jean', 5, 'Transfusion', 'Individual', 'Debit or credit card', 'Fulfilled', DATE_SUB(NOW(), INTERVAL 220 DAY)),
  (6, 'RQ-5006', 4, NULL, 'Myself', 'Paolo Tan',      '1985-06-21', 41, 'Male',   'O-', '09181112223', 'paolo.tan@gmail.com',          'Makati City',
      6, 6,    'Whole blood', 2, 2, 'Emergency', DATE_SUB(CURDATE(), INTERVAL 15 DAY), 'Makati Medical Center', 'Dr. Cruz', 6, 'Emergency surgery', 'Individual', 'GCash', 'Fulfilled', DATE_SUB(NOW(), INTERVAL 15 DAY)),
  (7, 'RQ-5007', 5, NULL, 'Myself', 'Nina Castro',    '2001-03-09', 25, 'Female', 'AB+', '09181112224', 'nina.castro@gmail.com',       'Quezon City',
      7, NULL, 'Whole blood', 3, 0, 'Routine', DATE_SUB(CURDATE(), INTERVAL 6 DAY), 'East Avenue Medical Center', 'Dr. Lim', 3, 'Routine support', 'Organization', 'Organization', 'Cancelled', DATE_SUB(NOW(), INTERVAL 6 DAY));

-- 13. Request Tracker Timeline Events
INSERT INTO blood_request_events (request_id, stage_index, stage_label, note, actor_user_id, created_at) VALUES
  (1, 0, 'Request Sent', 'Your request is currently being reviewed. It may take a couple of minutes for the request to be approved. Please stand by.', 3, NOW()),
  (2, 0, 'Request Sent', 'Request submitted.', 1, DATE_SUB(NOW(), INTERVAL 1 DAY)),
  (2, 1, 'Under Review', 'The blood bank is checking its stock and verifying your request.', 1, DATE_SUB(NOW(), INTERVAL 12 HOUR)),
  (3, 0, 'Request Sent', 'Request submitted.', 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),
  (3, 1, 'Under Review', 'Checking B+ stock.', 1, DATE_SUB(NOW(), INTERVAL 36 HOUR)),
  (3, 2, 'Approved',     'Your request was approved. Please prepare to pick up the blood at the blood bank.', 1, DATE_SUB(NOW(), INTERVAL 24 HOUR)),
  (4, 3, 'Released',     'Blood units released to patient.', 1, DATE_SUB(NOW(), INTERVAL 48 DAY)),
  (5, 3, 'Released',     'Blood units released to patient.', 1, DATE_SUB(NOW(), INTERVAL 220 DAY));
