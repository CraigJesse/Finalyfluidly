import express from 'express';
import { query, withTransaction } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { createHttpError } from '../middleware/errorHandler.js';
import { buildAuthUser } from './auth.routes.js';
import { getBloodTypeMap, formatDisplayDate } from '../utils/blood.js';
import { nextSequentialCode } from '../utils/codes.js';
import {
  BLOOD_TYPES,
  GENDERS,
  ZIP_REGEX,
  calculateAge,
  calculateBmi,
  cleanText,
  isValidEmail,
  isValidISODate,
  normalizePhone,
  todayISO,
} from '../utils/validators.js';

const router = express.Router();

function formatProfileRow(row) {
  if (!row) return {};
  return {
    accountType: row.role === 'donor' ? 'donor' : 'patient',
    firstName: row.first_name || '',
    middleName: row.middle_name || '',
    lastName: row.last_name || '',
    suffix: row.suffix || '',
    age: row.age != null ? String(row.age) : '',
    birthday: row.birthday ? String(row.birthday).slice(0, 10) : '',
    gender: row.gender || '',
    bloodType: row.blood_type || '',
    civilStatus: row.civil_status || '',
    nationality: row.nationality || '',
    height: row.height_cm != null ? String(row.height_cm) : '',
    weight: row.weight_kg != null ? String(row.weight_kg) : '',
    bmi: row.bmi != null ? String(row.bmi) : '',
    clearedToDonate: row.cleared_to_donate || '',
    recentIssues: row.recent_issues || '',
    issueDetails: row.issue_details || '',
    currentProvince: row.current_province || '',
    currentCity: row.current_city || '',
    currentZip: row.current_zip || '',
    currentBarangay: row.current_barangay || '',
    currentStreet: row.current_street || '',
    sameAddress: Boolean(row.same_as_current),
    permanentProvince: row.permanent_province || '',
    permanentCity: row.permanent_city || '',
    permanentZip: row.permanent_zip || '',
    permanentBarangay: row.permanent_barangay || '',
    permanentStreet: row.permanent_street || '',
    phonePrimary: row.phone_primary || '',
    phoneSecondary: row.phone_secondary || '',
    emailPrimary: row.email_primary || '',
    emailSecondary: row.email_secondary || '',
  };
}

// GET /api/profile
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT up.*, u.role, bt.label AS blood_type
       FROM user_profiles up
       JOIN users u ON u.id = up.user_id
       LEFT JOIN blood_types bt ON bt.id = up.blood_type_id
       WHERE up.user_id = ?
       LIMIT 1`,
      [req.user.id]
    );
    const profile = formatProfileRow(rows[0]);

    // Include linked donor donation history if available
    const donorRows = await query(
      `SELECT id, donor_code, total_donations, credits, last_donation_date
       FROM donors WHERE user_id = ? LIMIT 1`,
      [req.user.id]
    );
    let donor = null;
    if (donorRows[0]) {
      const historyRows = await query(
        `SELECT dn.donation_code AS id, dn.donation_date, bb.name AS location, dn.units, dn.status
         FROM donations dn
         JOIN blood_banks bb ON bb.id = dn.blood_bank_id
         WHERE dn.donor_id = ?
         ORDER BY dn.donation_date DESC, dn.id DESC`,
        [donorRows[0].id]
      );
      donor = {
        id: donorRows[0].donor_code,
        totalDonations: Number(donorRows[0].total_donations),
        credits: Number(donorRows[0].credits),
        lastDonation: donorRows[0].last_donation_date
          ? formatDisplayDate(donorRows[0].last_donation_date)
          : '—',
        history: historyRows.map((h) => ({
          id: h.id,
          date: formatDisplayDate(h.donation_date),
          location: h.location,
          units: Number(h.units),
          status: h.status,
        })),
      };
    }

    const user = await buildAuthUser(query, req.user.id);
    return res.json({ user, profile, donor });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/profile
router.put('/', requireAuth, async (req, res, next) => {
  try {
    const body = req.body || {};
    const fields = {};

    const accountType =
      req.user.role === 'admin'
        ? 'admin'
        : body.accountType === 'donor'
          ? 'donor'
          : 'patient';

    const firstName = cleanText(body.firstName);
    const middleName = cleanText(body.middleName) || null;
    const lastName = cleanText(body.lastName);
    const suffix = cleanText(body.suffix) || null;
    const birthday = cleanText(body.birthday);
    const gender = cleanText(body.gender);
    const bloodType = cleanText(body.bloodType);
    const civilStatus = cleanText(body.civilStatus) || null;
    const nationality = cleanText(body.nationality) || null;

    if (!firstName) fields.firstName = 'First name is required.';
    if (!lastName) fields.lastName = 'Last name is required.';

    if (!birthday || !isValidISODate(birthday)) {
      fields.birthday = 'Please enter a valid birthday.';
    } else if (birthday > todayISO()) {
      fields.birthday = 'Birthday cannot be in the future.';
    }
    const age = calculateAge(birthday);

    if (!GENDERS.includes(gender)) fields.gender = 'Please select your gender.';
    if (!BLOOD_TYPES.includes(bloodType)) fields.bloodType = 'Please select your blood type.';

    const heightRaw = cleanText(String(body.height ?? ''));
    const weightRaw = cleanText(String(body.weight ?? ''));
    const height = heightRaw ? Number(heightRaw) : null;
    const weight = weightRaw ? Number(weightRaw) : null;

    if (accountType === 'donor' && (height == null || !Number.isFinite(height))) {
      fields.height = 'Height (cm) is required for donors.';
    } else if (height != null && (!Number.isFinite(height) || height < 50 || height > 250)) {
      fields.height = 'Enter a valid height between 50 and 250 cm.';
    }

    if (accountType === 'donor' && (weight == null || !Number.isFinite(weight))) {
      fields.weight = 'Weight (kg) is required for donors.';
    } else if (weight != null && (!Number.isFinite(weight) || weight < 20 || weight > 300)) {
      fields.weight = 'Enter a valid weight between 20 and 300 kg.';
    }

    const bmi = height && weight ? calculateBmi(height, weight) : null;

    const clearedToDonate = cleanText(body.clearedToDonate);
    const recentIssues = cleanText(body.recentIssues);
    const issueDetails = cleanText(body.issueDetails) || null;

    if (!['Yes', 'No'].includes(clearedToDonate)) {
      fields.clearedToDonate = 'Please indicate if you are cleared to donate blood.';
    }
    if (!['Yes', 'No'].includes(recentIssues)) {
      fields.recentIssues = 'Please indicate if you have recent health issues.';
    }
    if (recentIssues === 'Yes' && !issueDetails) {
      fields.issueDetails = 'Please list your recent medical or health issues.';
    }

    const currentProvince = cleanText(body.currentProvince);
    const currentCity = cleanText(body.currentCity);
    const currentZip = cleanText(String(body.currentZip ?? ''));
    const currentBarangay = cleanText(body.currentBarangay);
    const currentStreet = cleanText(body.currentStreet) || null;

    if (!currentProvince) fields.currentProvince = 'Current province/region is required.';
    if (!currentCity) fields.currentCity = 'Current city/municipality is required.';
    if (!currentZip || !ZIP_REGEX.test(currentZip)) {
      fields.currentZip = 'Postal zip code must be 4–6 digits only.';
    }
    if (!currentBarangay) fields.currentBarangay = 'Current barangay is required.';

    const sameAddress = Boolean(body.sameAddress);
    const permanentProvince = sameAddress ? currentProvince : cleanText(body.permanentProvince);
    const permanentCity = sameAddress ? currentCity : cleanText(body.permanentCity);
    const permanentZip = sameAddress ? currentZip : cleanText(String(body.permanentZip ?? ''));
    const permanentBarangay = sameAddress ? currentBarangay : cleanText(body.permanentBarangay);
    const permanentStreet = sameAddress ? currentStreet : cleanText(body.permanentStreet) || null;

    if (!sameAddress) {
      if (!permanentProvince) fields.permanentProvince = 'Permanent province/region is required.';
      if (!permanentCity) fields.permanentCity = 'Permanent city/municipality is required.';
      if (!permanentZip || !ZIP_REGEX.test(permanentZip)) {
        fields.permanentZip = 'Permanent zip code must be 4–6 digits only.';
      }
      if (!permanentBarangay) fields.permanentBarangay = 'Permanent barangay is required.';
    }

    const phonePrimaryRaw = cleanText(body.phonePrimary);
    const phoneSecondaryRaw = cleanText(body.phoneSecondary);
    const phonePrimary = normalizePhone(phonePrimaryRaw);
    const phoneSecondary = phoneSecondaryRaw ? normalizePhone(phoneSecondaryRaw) : null;

    if (!phonePrimaryRaw || !phonePrimary) {
      fields.phonePrimary = 'Primary phone number is required (digits only, e.g., 09171234567).';
    }
    if (phoneSecondaryRaw && !phoneSecondary) {
      fields.phoneSecondary = 'Secondary phone number must contain digits only.';
    }

    const emailPrimaryRaw = cleanText(body.emailPrimary);
    const emailSecondaryRaw = cleanText(body.emailSecondary);
    if (!emailPrimaryRaw || !isValidEmail(emailPrimaryRaw)) {
      fields.emailPrimary = 'A valid primary email address is required.';
    }
    if (emailSecondaryRaw && !isValidEmail(emailSecondaryRaw)) {
      fields.emailSecondary = 'Secondary email address must be a valid email.';
    }

    if (Object.keys(fields).length > 0) {
      return next(createHttpError(400, Object.values(fields)[0], fields));
    }

    const emailPrimary = emailPrimaryRaw.toLowerCase();
    const emailSecondary = emailSecondaryRaw ? emailSecondaryRaw.toLowerCase() : null;
    const fullName = [firstName, middleName, lastName, suffix].filter(Boolean).join(' ');
    const summaryAddress = [currentStreet, currentBarangay, currentCity, currentProvince]
      .filter(Boolean)
      .join(', ');

    await withTransaction(async (conn) => {
      const { byLabel } = await getBloodTypeMap(conn);
      const bt = byLabel.get(bloodType);
      if (!bt) throw createHttpError(400, 'Invalid blood type.');

      const nextRole = req.user.role === 'admin' ? 'admin' : accountType;

      await conn.execute(
        `UPDATE users
         SET role = ?, full_name = ?, profile_completed = 1,
             email = COALESCE(email, ?),
             phone = COALESCE(phone, ?)
         WHERE id = ?`,
        [nextRole, fullName, emailPrimary, phonePrimary, req.user.id]
      );

      await conn.execute(
        `INSERT INTO user_profiles (
           user_id, first_name, middle_name, last_name, suffix, birthday, age, gender,
           blood_type_id, civil_status, nationality, height_cm, weight_kg, bmi,
           cleared_to_donate, recent_issues, issue_details,
           current_province, current_city, current_zip, current_barangay, current_street,
           same_as_current,
           permanent_province, permanent_city, permanent_zip, permanent_barangay, permanent_street,
           phone_primary, phone_secondary, email_primary, email_secondary
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           first_name = VALUES(first_name),
           middle_name = VALUES(middle_name),
           last_name = VALUES(last_name),
           suffix = VALUES(suffix),
           birthday = VALUES(birthday),
           age = VALUES(age),
           gender = VALUES(gender),
           blood_type_id = VALUES(blood_type_id),
           civil_status = VALUES(civil_status),
           nationality = VALUES(nationality),
           height_cm = VALUES(height_cm),
           weight_kg = VALUES(weight_kg),
           bmi = VALUES(bmi),
           cleared_to_donate = VALUES(cleared_to_donate),
           recent_issues = VALUES(recent_issues),
           issue_details = VALUES(issue_details),
           current_province = VALUES(current_province),
           current_city = VALUES(current_city),
           current_zip = VALUES(current_zip),
           current_barangay = VALUES(current_barangay),
           current_street = VALUES(current_street),
           same_as_current = VALUES(same_as_current),
           permanent_province = VALUES(permanent_province),
           permanent_city = VALUES(permanent_city),
           permanent_zip = VALUES(permanent_zip),
           permanent_barangay = VALUES(permanent_barangay),
           permanent_street = VALUES(permanent_street),
           phone_primary = VALUES(phone_primary),
           phone_secondary = VALUES(phone_secondary),
           email_primary = VALUES(email_primary),
           email_secondary = VALUES(email_secondary)`,
        [
          req.user.id,
          firstName,
          middleName,
          lastName,
          suffix,
          birthday,
          age,
          gender,
          bt.id,
          civilStatus,
          nationality,
          height,
          weight,
          bmi,
          clearedToDonate,
          recentIssues,
          recentIssues === 'Yes' ? issueDetails : null,
          currentProvince,
          currentCity,
          currentZip,
          currentBarangay,
          currentStreet,
          sameAddress ? 1 : 0,
          permanentProvince,
          permanentCity,
          permanentZip,
          permanentBarangay,
          permanentStreet,
          phonePrimary,
          phoneSecondary,
          emailPrimary,
          emailSecondary,
        ]
      );

      // Keep donor / patient directory synced with the user's profile
      if (accountType === 'donor') {
        const [existingDonor] = await conn.execute('SELECT id FROM donors WHERE user_id = ? LIMIT 1', [req.user.id]);
        if (existingDonor[0]) {
          await conn.execute(
            `UPDATE donors
             SET full_name = ?, blood_type_id = ?, sex = ?, birthday = ?,
                 email = ?, contact_number = ?, address = ?
             WHERE id = ?`,
            [fullName, bt.id, gender, birthday, emailPrimary, phonePrimary, summaryAddress, existingDonor[0].id]
          );
        } else {
          const donorCode = await nextSequentialCode(conn, 'donors', 'donor_code', 'DR-', 2001);
          await conn.execute(
            `INSERT INTO donors (donor_code, user_id, full_name, blood_type_id, sex, birthday, email, contact_number, address, credits, total_donations, is_active)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1)`,
            [donorCode, req.user.id, fullName, bt.id, gender, birthday, emailPrimary, phonePrimary, summaryAddress]
          );
        }
      } else if (accountType === 'patient') {
        const [existingPatient] = await conn.execute('SELECT id FROM patients WHERE user_id = ? LIMIT 1', [req.user.id]);
        if (existingPatient[0]) {
          await conn.execute(
            `UPDATE patients
             SET full_name = ?, blood_type_id = ?, sex = ?, birthday = ?,
                 email = ?, contact_number = ?, address = ?, illness_history = ?
             WHERE id = ?`,
            [
              fullName,
              bt.id,
              gender,
              birthday,
              emailPrimary,
              phonePrimary,
              summaryAddress,
              issueDetails || '',
              existingPatient[0].id,
            ]
          );
        } else {
          const patientCode = await nextSequentialCode(conn, 'patients', 'patient_code', 'PT-', 4001);
          await conn.execute(
            `INSERT INTO patients (patient_code, user_id, full_name, blood_type_id, sex, birthday, email, contact_number, address, illness_history)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              patientCode,
              req.user.id,
              fullName,
              bt.id,
              gender,
              birthday,
              emailPrimary,
              phonePrimary,
              summaryAddress,
              issueDetails || '',
            ]
          );
        }
      }
    });

    const user = await buildAuthUser(query, req.user.id);
    const updatedRows = await query(
      `SELECT up.*, u.role, bt.label AS blood_type
       FROM user_profiles up
       JOIN users u ON u.id = up.user_id
       LEFT JOIN blood_types bt ON bt.id = up.blood_type_id
       WHERE up.user_id = ? LIMIT 1`,
      [req.user.id]
    );

    return res.json({ user, profile: formatProfileRow(updatedRows[0]), message: 'Profile saved successfully.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
