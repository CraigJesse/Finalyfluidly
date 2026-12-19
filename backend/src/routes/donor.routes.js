import express from 'express';
import { query, withTransaction } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { createHttpError } from '../middleware/errorHandler.js';
import { COMPATIBLE_DONORS } from '../utils/blood.js';
import { nextSequentialCode } from '../utils/codes.js';
import {
  GENDERS,
  calculateAge,
  cleanText,
  isValidEmail,
  isValidISODate,
  normalizePhone,
  todayISO,
} from '../utils/validators.js';

const router = express.Router();

// GET /api/donor/dashboard
router.get('/donor/dashboard', requireAuth, async (req, res, next) => {
  try {
    const userRows = await query(
      `SELECT u.id, u.user_code, u.full_name, u.email, u.role, u.is_active,
              bt.label AS profile_blood_type
       FROM users u
       LEFT JOIN user_profiles up ON up.user_id = u.id
       LEFT JOIN blood_types bt ON bt.id = up.blood_type_id
       WHERE u.id = ? LIMIT 1`,
      [req.user.id]
    );
    const u = userRows[0];
    if (!u) return next(createHttpError(404, 'User not found.'));

    const donorRows = await query(
      `SELECT d.id, d.donor_code, d.credits, d.total_donations, d.is_active, bt.label AS blood_type
       FROM donors d
       JOIN blood_types bt ON bt.id = d.blood_type_id
       WHERE d.user_id = ? LIMIT 1`,
      [req.user.id]
    );
    const donor = donorRows[0];

    let history = [];
    if (donor) {
      const donationRows = await query(
        `SELECT dn.id, dn.donation_code, dn.donation_date AS date, dn.units AS pints,
                bb.name AS place, dn.status
         FROM donations dn
         JOIN blood_banks bb ON bb.id = dn.blood_bank_id
         WHERE dn.donor_id = ?
         ORDER BY dn.donation_date DESC, dn.id DESC`,
        [donor.id]
      );
      history = donationRows.map((h) => ({
        id: h.donation_code || h.id,
        date: String(h.date).slice(0, 10),
        pints: Number(h.pints),
        place: h.place,
        status: h.status,
      }));
    }

    // Also show pending donation offers as scheduled items
    const offerRows = await query(
      `SELECT o.offer_code, o.preferred_date AS date, COALESCE(bb.name, bn.name, 'Partner Blood Bank') AS place, o.status
       FROM donation_offers o
       LEFT JOIN blood_needs bn ON bn.id = o.blood_need_id
       LEFT JOIN blood_banks bb ON bb.id = bn.blood_bank_id
       WHERE o.user_id = ? AND o.status IN ('Pending', 'Approved')
       ORDER BY o.preferred_date ASC`,
      [req.user.id]
    );
    const scheduledOffers = offerRows.map((o) => ({
      id: o.offer_code,
      date: String(o.date).slice(0, 10),
      pints: 1,
      place: o.place,
      status: 'scheduled',
    }));

    const drives = await query(
      `SELECT id, title, place, drive_date AS date, time_range AS time, slots_left AS slots
       FROM blood_drives
       WHERE is_active = 1 AND drive_date >= CURDATE()
       ORDER BY drive_date ASC
       LIMIT 6`
    );

    const bloodType = donor?.blood_type || u.profile_blood_type || 'O+';

    res.json({
      donor: {
        name: u.full_name,
        userId: donor?.donor_code || u.user_code,
        email: u.email || '',
        bloodType,
        credits: Number(donor?.credits || 0),
        active: Boolean(donor ? donor.is_active : u.is_active),
        totalDonations: Number(donor?.total_donations || 0),
      },
      compatible: COMPATIBLE_DONORS[bloodType] || [],
      history: [...scheduledOffers, ...history],
      drives: drives.map((d) => ({ ...d, date: String(d.date).slice(0, 10), slots: Number(d.slots) })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/donation-offers/mine
router.get('/donation-offers/mine', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT o.offer_code AS id, o.preferred_date AS preferredDate, o.status, o.created_at AS createdAt,
              bn.name AS targetName, bt.label AS targetBloodType
       FROM donation_offers o
       LEFT JOIN blood_needs bn ON bn.id = o.blood_need_id
       LEFT JOIN blood_types bt ON bt.id = bn.blood_type_id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json({ offers: rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/donation-offers
router.post('/donation-offers', requireAuth, async (req, res, next) => {
  try {
    const b = req.body || {};
    const fields = {};

    const lastName = cleanText(b.lastName);
    const firstName = cleanText(b.firstName);
    const middleName = cleanText(b.middleName) || null;
    const birthDate = cleanText(b.birthDate);
    const sex = cleanText(b.sex);
    const civilStatus = cleanText(b.civilStatus);
    const address = cleanText(b.address);
    const contactRaw = cleanText(b.contact);
    const contact = normalizePhone(contactRaw);
    const emailRaw = cleanText(b.email);
    const occupation = cleanText(b.occupation);
    const idType = cleanText(b.idType);
    const idNumber = cleanText(b.idNumber);
    const lastDonation = cleanText(b.lastDonation) || null;
    const pastCountRaw = b.pastCount;
    const preferredDate = cleanText(b.preferredDate);

    if (!lastName) fields.lastName = 'Last name is required.';
    if (!firstName) fields.firstName = 'First name is required.';
    if (!birthDate || !isValidISODate(birthDate) || birthDate > todayISO()) {
      fields.birthDate = 'Enter a valid date of birth (not in the future).';
    }
    const age = calculateAge(birthDate);
    if (!GENDERS.includes(sex)) fields.sex = 'Please select sex.';
    if (!civilStatus) fields.civilStatus = 'Please select civil status.';
    if (!address) fields.address = 'Address is required.';
    if (!contactRaw || !contact) {
      fields.contact = 'Enter a valid contact number using digits only (e.g., 09171234567).';
    }
    if (emailRaw && !isValidEmail(emailRaw)) {
      fields.email = 'Please enter a valid email address.';
    }
    if (!occupation) fields.occupation = 'Occupation is required.';
    if (!idType) fields.idType = 'Valid ID type is required.';
    if (!idNumber) fields.idNumber = 'Valid ID number is required.';
    if (lastDonation && (!isValidISODate(lastDonation) || lastDonation > todayISO())) {
      fields.lastDonation = 'Last donation date cannot be in the future.';
    }
    const pastCount = Number(pastCountRaw);
    if (pastCountRaw === '' || pastCountRaw == null || !Number.isInteger(pastCount) || pastCount < 0) {
      fields.pastCount = 'Previous donations must be a whole number (0 or more).';
    }
    if (!preferredDate || !isValidISODate(preferredDate) || preferredDate < todayISO()) {
      fields.preferredDate = 'Preferred donation date must be today or in the future.';
    }

    const guardianConsent = Boolean(b.guardianConsent);
    if (age != null && age < 18 && !guardianConsent) {
      fields.guardianConsent = 'Parent or guardian consent is required for donors under 18.';
    }
    if (!b.truthfulConsent || !b.collectionConsent) {
      fields.consent = 'Please confirm both consent checkboxes.';
    }

    const screenings = Array.isArray(b.screenings) ? b.screenings : [];
    const sleepHours = b.sleepHours === '' || b.sleepHours == null ? null : Number(b.sleepHours);
    if (req.user.role === 'patient') {
      if (screenings.length === 0) {
        fields.screenings = 'Please complete all medical clearance screening questions.';
      }
      if (sleepHours == null || !Number.isFinite(sleepHours) || sleepHours < 0 || sleepHours > 24) {
        fields.sleepHours = 'Please enter valid hours of sleep (0–24).';
      }
      if (!b.medicalClearedDeclared) {
        fields.medicalClearedDeclared = 'Please confirm the medical clearance declaration.';
      }
    }

    if (Object.keys(fields).length) {
      return next(createHttpError(400, Object.values(fields)[0], fields));
    }

    const offer = await withTransaction(async (conn) => {
      const offerCode = await nextSequentialCode(conn, 'donation_offers', 'offer_code', 'DO-', 6001);
      const [result] = await conn.execute(
        `INSERT INTO donation_offers (
           offer_code, user_id, blood_need_id, last_name, first_name, middle_name,
           birth_date, sex, civil_status, address, contact_number, email,
           occupation, id_type, id_number, last_donation_date, past_count,
           preferred_date, guardian_consent, sleep_hours, medical_cleared_declared,
           truthful_consent, collection_consent, status
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [
          offerCode,
          req.user.id,
          b.needId ? Number(b.needId) : null,
          lastName,
          firstName,
          middleName,
          birthDate,
          sex,
          civilStatus,
          address,
          contact,
          emailRaw ? emailRaw.toLowerCase() : null,
          occupation,
          idType,
          idNumber,
          lastDonation,
          pastCount,
          preferredDate,
          guardianConsent ? 1 : 0,
          sleepHours,
          b.medicalClearedDeclared ? 1 : 0,
          1,
          1,
        ]
      );

      for (const s of screenings) {
        if (s?.question && (s.answer === 'Yes' || s.answer === 'No')) {
          await conn.execute(
            `INSERT INTO donation_offer_screenings (offer_id, question_text, answer)
             VALUES (?, ?, ?)`,
            [result.insertId, cleanText(s.question).slice(0, 255), s.answer]
          );
        }
      }

      return { id: offerCode, status: 'Pending', preferredDate };
    });

    res.status(201).json({
      offer,
      message: 'Your donation offer has been submitted and is waiting for admin review.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
