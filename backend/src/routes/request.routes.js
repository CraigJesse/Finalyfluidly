import express from 'express';
import { query, withTransaction } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { createHttpError } from '../middleware/errorHandler.js';
import {
  COMPATIBLE_DONORS,
  TRACKER_STEPS,
  getBloodTypeMap,
  statusToStageIndex,
} from '../utils/blood.js';
import { nextSequentialCode } from '../utils/codes.js';
import {
  BLOOD_TYPES,
  COMPONENTS,
  GENDERS,
  URGENCIES,
  calculateAge,
  cleanText,
  isValidEmail,
  isValidISODate,
  normalizePhone,
  todayISO,
} from '../utils/validators.js';

const router = express.Router();

// GET /api/requests/dashboard
router.get('/requests/dashboard', requireAuth, async (req, res, next) => {
  try {
    const userRows = await query(
      `SELECT u.id, u.user_code, u.full_name, u.email,
              bt.label AS profile_blood_type,
              p.id AS patient_pk, p.patient_code, pbt.label AS patient_blood_type
       FROM users u
       LEFT JOIN user_profiles up ON up.user_id = u.id
       LEFT JOIN blood_types bt ON bt.id = up.blood_type_id
       LEFT JOIN patients p ON p.user_id = u.id
       LEFT JOIN blood_types pbt ON pbt.id = p.blood_type_id
       WHERE u.id = ? LIMIT 1`,
      [req.user.id]
    );
    const u = userRows[0];
    if (!u) return next(createHttpError(404, 'User not found.'));

    const allRequests = await query(
      `SELECT br.id, br.request_code, br.units, br.units_received, br.status,
              br.requested_at, br.updated_at,
              bt.label AS blood_type,
              COALESCE(bb.name, 'Partner Blood Bank') AS place
       FROM blood_requests br
       JOIN blood_types bt ON bt.id = br.blood_type_id
       LEFT JOIN blood_banks bb ON bb.id = br.blood_bank_id
       WHERE br.requested_by_user_id = ? OR (? IS NOT NULL AND br.patient_id = ?)
       ORDER BY br.requested_at DESC, br.id DESC`,
      [req.user.id, u.patient_pk, u.patient_pk]
    );

    const activeRow = allRequests.find((r) => ['Pending', 'Processing', 'Approved'].includes(r.status)) || null;
    let activeRequest = null;

    if (activeRow) {
      const eventRows = await query(
        `SELECT stage_index, created_at FROM blood_request_events WHERE request_id = ? ORDER BY stage_index ASC`,
        [activeRow.id]
      );
      const step = statusToStageIndex(activeRow.status);
      const times = [null, null, null, null];
      for (const ev of eventRows) {
        if (ev.stage_index >= 0 && ev.stage_index <= 3) {
          times[ev.stage_index] = String(ev.created_at).replace(' ', 'T').slice(0, 16);
        }
      }
      if (!times[0]) {
        times[0] = String(activeRow.requested_at).replace(' ', 'T').slice(0, 16);
      }
      if (!times[step]) {
        times[step] = String(activeRow.updated_at).replace(' ', 'T').slice(0, 16);
      }

      activeRequest = {
        id: activeRow.request_code,
        bloodType: activeRow.blood_type,
        pints: Number(activeRow.units),
        place: activeRow.place,
        status: activeRow.status,
        step,
        times,
      };
    }

    const history = allRequests
      .filter((r) => r.status === 'Fulfilled')
      .map((r) => ({
        id: r.request_code,
        date: String(r.requested_at).slice(0, 10),
        bloodType: r.blood_type,
        pints: Number(r.units_received || r.units),
        place: r.place,
      }));

    const bloodBanks = await query(
      `SELECT id, name, city, address, latitude AS lat, longitude AS lng
       FROM blood_banks WHERE is_active = 1 ORDER BY name`
    );

    const bloodType = u.patient_blood_type || u.profile_blood_type || 'O+';

    res.json({
      patient: {
        name: u.full_name,
        userId: u.patient_code || u.user_code,
        email: u.email || '',
        bloodType,
        photo: null,
      },
      compatible: COMPATIBLE_DONORS[bloodType] || [],
      trackerSteps: TRACKER_STEPS,
      activeRequest,
      history,
      bloodBanks: bloodBanks.map((b) => ({ ...b, lat: Number(b.lat), lng: Number(b.lng) })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/requests/mine
router.get('/requests/mine', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT br.request_code AS id, br.patient_name AS patientName, bt.label AS bloodType,
              br.units, br.urgency, br.status, br.requested_at AS requestedAt,
              COALESCE(bb.name, 'Partner Blood Bank') AS place
       FROM blood_requests br
       JOIN blood_types bt ON bt.id = br.blood_type_id
       LEFT JOIN blood_banks bb ON bb.id = br.blood_bank_id
       LEFT JOIN patients p ON p.id = br.patient_id
       WHERE br.requested_by_user_id = ? OR p.user_id = ?
       ORDER BY br.requested_at DESC`,
      [req.user.id, req.user.id]
    );
    res.json({ requests: rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/requests
router.post('/requests', requireAuth, async (req, res, next) => {
  try {
    const b = req.body || {};
    const fields = {};

    const requestFor = b.requestFor === 'Someone else' ? 'Someone else' : 'Myself';
    const patientName = cleanText(b.patientName);
    const birthDate = cleanText(b.birthDate);
    const sex = cleanText(b.sex);
    const patientBloodType = cleanText(b.patientBloodType);
    const contactRaw = cleanText(b.contact);
    const contact = normalizePhone(contactRaw);
    const emailRaw = cleanText(b.email);
    const address = cleanText(b.address);

    const bloodType = cleanText(b.bloodType);
    const component = cleanText(b.component);
    const pints = Number(b.pints);
    const urgency = cleanText(b.urgency);
    const dateNeeded = cleanText(b.dateNeeded);
    const hospital = cleanText(b.hospital);
    const physician = cleanText(b.physician);
    const place = cleanText(b.place);
    const reason = cleanText(b.reason);
    const paymentRaw = cleanText(b.payment);

    if (!patientName) fields.patientName = 'Patient full name is required.';
    if (!birthDate || !isValidISODate(birthDate) || birthDate > todayISO()) {
      fields.birthDate = 'Enter a valid date of birth (not in the future).';
    }
    const age = calculateAge(birthDate);
    if (!GENDERS.includes(sex)) fields.sex = 'Please select sex.';
    if (![...BLOOD_TYPES, 'Unknown'].includes(patientBloodType)) {
      fields.patientBloodType = 'Please select patient blood type.';
    }
    if (!contactRaw || !contact) {
      fields.contact = 'Enter a valid contact number using digits only (e.g., 09171234567).';
    }
    if (emailRaw && !isValidEmail(emailRaw)) {
      fields.email = 'Please enter a valid email address.';
    }
    if (!address) fields.address = 'Address is required.';

    if (!BLOOD_TYPES.includes(bloodType)) fields.bloodType = 'Please select the blood type needed.';
    if (!COMPONENTS.includes(component)) fields.component = 'Please select a blood component.';
    if (!Number.isInteger(pints) || pints < 1 || pints > 10) {
      fields.pints = 'Number of units (pints) must be a whole number between 1 and 10.';
    }
    if (!URGENCIES.includes(urgency)) fields.urgency = 'Please select urgency level.';
    if (!dateNeeded || !isValidISODate(dateNeeded) || dateNeeded < todayISO()) {
      fields.dateNeeded = 'Date needed must be today or in the future.';
    }
    if (!hospital) fields.hospital = 'Hospital name is required.';
    if (!physician) fields.physician = 'Attending physician is required.';
    if (!place) fields.place = 'Please choose a preferred blood bank.';
    if (!reason) fields.reason = 'Please state the reason or diagnosis.';
    if (!paymentRaw) fields.payment = 'Please choose a payment method.';

    if (Object.keys(fields).length) {
      return next(createHttpError(400, Object.values(fields)[0], fields));
    }

    const [paymentCategoryPart, paymentMethodPart] = paymentRaw.includes(':')
      ? paymentRaw.split(':').map((s) => s.trim())
      : ['Individual', paymentRaw];

    const created = await withTransaction(async (conn) => {
      const { byLabel } = await getBloodTypeMap(conn);
      const bt = byLabel.get(bloodType);
      if (!bt) throw createHttpError(400, 'Invalid blood type.');

      const [bankRows] = await conn.execute(
        'SELECT id, name FROM blood_banks WHERE name = ? OR id = ? LIMIT 1',
        [place, Number(b.bloodBankId) || 0]
      );
      const bank = bankRows[0] || null;
      if (!bank) throw createHttpError(400, 'Selected blood bank was not found.');

      // If paying with Fluidly credits, ensure donor account has sufficient credits (10 credits per pint)
      let creditsUsed = 0;
      if (paymentMethodPart.toLowerCase().includes('fluidly credits')) {
        const neededCredits = pints * 10;
        const [donorRows] = await conn.execute(
          'SELECT id, credits FROM donors WHERE user_id = ? LIMIT 1 FOR UPDATE',
          [req.user.id]
        );
        const donor = donorRows[0];
        if (!donor || donor.credits < neededCredits) {
          throw createHttpError(
            400,
            `Not enough Fluidly credits. You need ${neededCredits} credits for ${pints} pint${pints > 1 ? 's' : ''}.`
          );
        }
        creditsUsed = neededCredits;
        await conn.execute('UPDATE donors SET credits = credits - ? WHERE id = ?', [creditsUsed, donor.id]);
      }

      // Ensure user has a patient record if requesting for themselves
      let patientPk = null;
      const [patientRows] = await conn.execute('SELECT id FROM patients WHERE user_id = ? LIMIT 1', [req.user.id]);
      if (patientRows[0]) {
        patientPk = patientRows[0].id;
      } else if (requestFor === 'Myself') {
        const patientCode = await nextSequentialCode(conn, 'patients', 'patient_code', 'PT-', 4001);
        const [insPatient] = await conn.execute(
          `INSERT INTO patients (patient_code, user_id, full_name, blood_type_id, sex, birthday, email, contact_number, address, illness_history)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [patientCode, req.user.id, patientName, bt.id, sex, birthDate, emailRaw ? emailRaw.toLowerCase() : null, contact, address, reason]
        );
        patientPk = insPatient.insertId;
      }

      const requestCode = await nextSequentialCode(conn, 'blood_requests', 'request_code', 'RQ-', 5001);
      const [insReq] = await conn.execute(
        `INSERT INTO blood_requests (
           request_code, patient_id, requested_by_user_id, request_for,
           patient_name, birth_date, age, sex, patient_blood_type,
           contact_number, email, address,
           blood_type_id, component, units, units_received, urgency, date_needed,
           hospital, physician, blood_bank_id, reason,
           payment_category, payment_method, credits_used, status
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
        [
          requestCode,
          patientPk,
          req.user.id,
          requestFor,
          patientName,
          birthDate,
          age,
          sex,
          patientBloodType,
          contact,
          emailRaw ? emailRaw.toLowerCase() : null,
          address,
          bt.id,
          component,
          pints,
          urgency,
          dateNeeded,
          hospital,
          physician,
          bank.id,
          reason,
          paymentCategoryPart,
          paymentMethodPart,
          creditsUsed,
        ]
      );

      await conn.execute(
        `INSERT INTO blood_request_events (request_id, stage_index, stage_label, note, actor_user_id)
         VALUES (?, 0, 'Request Sent', ?, ?)`,
        [
          insReq.insertId,
          TRACKER_STEPS[0].note,
          req.user.id,
        ]
      );

      return {
        id: requestCode,
        bloodType,
        pints,
        place: bank.name,
        status: 'Pending',
        step: 0,
        times: [new Date().toISOString().slice(0, 16), null, null, null],
      };
    });

    res.status(201).json({ request: created, message: 'Blood request submitted successfully.' });
  } catch (err) {
    next(err);
  }
});

export default router;
