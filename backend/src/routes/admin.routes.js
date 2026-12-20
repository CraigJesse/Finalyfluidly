import express from 'express';
import { query, withTransaction } from '../config/db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { createHttpError } from '../middleware/errorHandler.js';
import {
  COMPATIBLE_DONORS,
  TRACKER_STEPS,
  formatDisplayDate,
  getBloodTypeMap,
} from '../utils/blood.js';
import { nextSequentialCode } from '../utils/codes.js';
import {
  BLOOD_TYPES,
  GENDERS,
  cleanText,
  isValidEmail,
  isValidISODate,
  normalizePhone,
  todayISO,
} from '../utils/validators.js';

const router = express.Router();

// All admin routes require an authenticated admin account
router.use(requireAuth, requireRole('admin'));

async function fetchInventorySummary(connOrQuery = query) {
  const exec = typeof connOrQuery === 'function'
    ? connOrQuery
    : async (sql, params) => (await connOrQuery.execute(sql, params))[0];

  const rows = await exec(
    `SELECT id, label, name, low_stock_threshold,
            available, reserved, expiring_soon, expired
     FROM v_blood_inventory_summary`
  );
  return rows.map((r) => ({
    id: r.id,
    label: r.label,
    name: r.name,
    lowStockThreshold: Number(r.low_stock_threshold),
    available: Number(r.available),
    reserved: Number(r.reserved),
    expiringSoon: Number(r.expiring_soon),
    expired: Number(r.expired),
  }));
}

async function fetchFormattedRequests() {
  const rows = await query(
    `SELECT br.id AS pk, br.request_code AS id, br.patient_name AS patientName,
            bt.label AS bloodType, br.units, br.units_received AS unitsReceived,
            br.requested_at, br.status, br.urgency, br.component,
            br.hospital, br.physician, br.reason, br.payment_method AS paymentMethod,
            COALESCE(bb.name, '—') AS location
     FROM blood_requests br
     JOIN blood_types bt ON bt.id = br.blood_type_id
     LEFT JOIN blood_banks bb ON bb.id = br.blood_bank_id
     ORDER BY br.requested_at DESC, br.id DESC`
  );
  return rows.map((r) => ({
    id: r.id,
    patientName: r.patientName,
    bloodType: r.bloodType,
    units: Number(r.units),
    unitsReceived: Number(r.unitsReceived || 0),
    date: formatDisplayDate(r.requested_at),
    isoDate: String(r.requested_at).slice(0, 10),
    status: r.status,
    urgency: r.urgency,
    component: r.component,
    hospital: r.hospital || '',
    physician: r.physician || '',
    reason: r.reason || '',
    paymentMethod: r.paymentMethod || '',
    location: r.location,
  }));
}

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const [bloodTypes, requests, donations] = await Promise.all([
      fetchInventorySummary(),
      fetchFormattedRequests(),
      query(`SELECT donation_code AS id, donation_date, units FROM donations ORDER BY donation_date DESC`),
    ]);

    const currentYm = todayISO().slice(0, 7);
    const donationsThisMonth = donations.filter((d) => String(d.donation_date).startsWith(currentYm)).length;

    res.json({ bloodTypes, requests, donationsThisMonth });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/inventory
router.get('/inventory', async (_req, res, next) => {
  try {
    const bloodTypes = await fetchInventorySummary();
    res.json({ bloodTypes });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/inventory/:typeId
router.get('/inventory/:typeId', async (req, res, next) => {
  try {
    const typeId = cleanText(req.params.typeId);
    const bloodTypes = await fetchInventorySummary();
    const type = bloodTypes.find((b) => b.id === typeId);
    if (!type) return next(createHttpError(404, 'Blood type not found.'));

    const rows = await query(
      `SELECT bu.bag_number AS bag, COALESCE(dn.donation_code, '—') AS donationId,
              bu.collected_date AS collected, bu.expiry_date AS expiry, bu.status
       FROM blood_units bu
       JOIN blood_types bt ON bt.id = bu.blood_type_id
       LEFT JOIN donations dn ON dn.id = bu.donation_id
       WHERE bt.slug = ?
       ORDER BY bu.collected_date DESC, bu.id DESC`,
      [typeId]
    );

    res.json({
      type,
      bags: rows.map((b) => ({
        bag: b.bag,
        donationId: b.donationId,
        collected: formatDisplayDate(b.collected),
        expiry: formatDisplayDate(b.expiry),
        status: b.status,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/requests
router.get('/requests', async (_req, res, next) => {
  try {
    const [requests, bloodTypes] = await Promise.all([
      fetchFormattedRequests(),
      fetchInventorySummary(),
    ]);
    res.json({ requests, bloodTypes });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/requests/:requestCode/approve
router.post('/requests/:requestCode/approve', async (req, res, next) => {
  try {
    const requestCode = cleanText(req.params.requestCode);
    const donorLabel = cleanText(req.body.donorBloodType || req.body.donorLabel);

    const result = await withTransaction(async (conn) => {
      const [reqRows] = await conn.execute(
        `SELECT br.id, br.request_code, br.units, br.status, bt.label AS requested_type
         FROM blood_requests br
         JOIN blood_types bt ON bt.id = br.blood_type_id
         WHERE br.request_code = ? LIMIT 1 FOR UPDATE`,
        [requestCode]
      );
      const r = reqRows[0];
      if (!r) throw createHttpError(404, 'Blood request not found.');
      if (!['Pending', 'Processing'].includes(r.status)) {
        throw createHttpError(400, `Cannot approve a request that is already ${r.status}.`);
      }

      const chosenLabel = donorLabel || r.requested_type;
      const allowed = COMPATIBLE_DONORS[r.requested_type] || [];
      if (!allowed.includes(chosenLabel)) {
        throw createHttpError(400, `${chosenLabel} is not compatible with ${r.requested_type}.`);
      }

      const { byLabel } = await getBloodTypeMap(conn);
      const bt = byLabel.get(chosenLabel);
      if (!bt) throw createHttpError(400, 'Invalid blood type.');

      const requestedUnits = Number(r.units);
      const [availableUnits] = await conn.execute(
        `SELECT id FROM blood_units
         WHERE blood_type_id = ? AND status = 'Available'
         ORDER BY expiry_date ASC, id ASC
         LIMIT ${requestedUnits} FOR UPDATE`,
        [bt.id]
      );

      if (availableUnits.length < requestedUnits) {
        throw createHttpError(
          400,
          `Not enough ${chosenLabel} units in stock (${availableUnits.length} available, ${r.units} needed).`
        );
      }

      const unitIds = availableUnits.map((u) => u.id);
      const placeholders = unitIds.map(() => '?').join(',');
      await conn.execute(
        `UPDATE blood_units SET status = 'Released', request_id = ? WHERE id IN (${placeholders})`,
        [r.id, ...unitIds]
      );

      await conn.execute(
        `UPDATE blood_requests
         SET status = 'Approved', fulfilled_blood_type_id = ?, units_received = ?
         WHERE id = ?`,
        [bt.id, requestedUnits, r.id]
      );

      await conn.execute(
        `INSERT INTO blood_request_events (request_id, stage_index, stage_label, note, actor_user_id)
         VALUES (?, 2, 'Approved', ?, ?)`,
        [r.id, TRACKER_STEPS[2].note, req.user.id]
      );

      return { requestCode: r.request_code, status: 'Approved', fulfilledWith: chosenLabel };
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/requests/:requestCode/process
router.post('/requests/:requestCode/process', async (req, res, next) => {
  try {
    const requestCode = cleanText(req.params.requestCode);
    await withTransaction(async (conn) => {
      const [rows] = await conn.execute(
        'SELECT id, status FROM blood_requests WHERE request_code = ? LIMIT 1 FOR UPDATE',
        [requestCode]
      );
      const r = rows[0];
      if (!r) throw createHttpError(404, 'Blood request not found.');
      if (r.status !== 'Pending') throw createHttpError(400, 'Only pending requests can be marked as processing.');
      await conn.execute(`UPDATE blood_requests SET status = 'Processing' WHERE id = ?`, [r.id]);
      await conn.execute(
        `INSERT INTO blood_request_events (request_id, stage_index, stage_label, note, actor_user_id)
         VALUES (?, 1, 'Under Review', ?, ?)`,
        [r.id, TRACKER_STEPS[1].note, req.user.id]
      );
    });
    res.json({ requestCode, status: 'Processing' });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/requests/:requestCode/fulfill
router.post('/requests/:requestCode/fulfill', async (req, res, next) => {
  try {
    const requestCode = cleanText(req.params.requestCode);
    await withTransaction(async (conn) => {
      const [rows] = await conn.execute(
        'SELECT id, status, units FROM blood_requests WHERE request_code = ? LIMIT 1 FOR UPDATE',
        [requestCode]
      );
      const r = rows[0];
      if (!r) throw createHttpError(404, 'Blood request not found.');
      if (r.status !== 'Approved') throw createHttpError(400, 'Only approved requests can be marked as fulfilled.');
      await conn.execute(
        `UPDATE blood_requests SET status = 'Fulfilled', units_received = ? WHERE id = ?`,
        [r.units, r.id]
      );
      await conn.execute(
        `INSERT INTO blood_request_events (request_id, stage_index, stage_label, note, actor_user_id)
         VALUES (?, 3, 'Released', ?, ?)`,
        [r.id, TRACKER_STEPS[3].note, req.user.id]
      );
    });
    res.json({ requestCode, status: 'Fulfilled' });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/requests/:requestCode/no-stock
router.post('/requests/:requestCode/no-stock', async (req, res, next) => {
  try {
    const requestCode = cleanText(req.params.requestCode);
    await withTransaction(async (conn) => {
      const [rows] = await conn.execute(
        'SELECT id, status FROM blood_requests WHERE request_code = ? LIMIT 1 FOR UPDATE',
        [requestCode]
      );
      const r = rows[0];
      if (!r) throw createHttpError(404, 'Blood request not found.');
      if (!['Pending', 'Processing'].includes(r.status)) {
        throw createHttpError(400, `Cannot cancel a request that is already ${r.status}.`);
      }
      await conn.execute(`UPDATE blood_requests SET status = 'Cancelled' WHERE id = ?`, [r.id]);
    });
    res.json({ requestCode, status: 'Cancelled' });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/donations
router.get('/donations', async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT dn.donation_code AS id, d.donor_code AS donorId, d.full_name AS donorName,
              bt.label AS bloodType, dn.donation_date, bb.name AS location,
              dn.units, d.contact_number AS contact, dn.status
       FROM donations dn
       JOIN donors d ON d.id = dn.donor_id
       JOIN blood_types bt ON bt.id = dn.blood_type_id
       JOIN blood_banks bb ON bb.id = dn.blood_bank_id
       ORDER BY dn.donation_date DESC, dn.id DESC`
    );
    res.json({
      donations: rows.map((d) => ({
        ...d,
        date: formatDisplayDate(d.donation_date),
        isoDate: String(d.donation_date).slice(0, 10),
        units: Number(d.units),
      })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/donors
router.get('/donors', async (_req, res, next) => {
  try {
    const [donorRows, donationRows] = await Promise.all([
      query(
        `SELECT d.id AS pk, d.donor_code AS id, d.full_name AS name, bt.label AS bloodType,
                d.sex, d.birthday, d.email, d.contact_number AS contact, d.address,
                d.credits, d.total_donations AS totalDonations, d.last_donation_date AS lastDonation
         FROM donors d
         JOIN blood_types bt ON bt.id = d.blood_type_id
         ORDER BY d.id DESC`
      ),
      query(
        `SELECT dn.donor_id, dn.donation_code AS id, dn.donation_date, bb.name AS location, dn.units
         FROM donations dn
         JOIN blood_banks bb ON bb.id = dn.blood_bank_id
         ORDER BY dn.donation_date DESC, dn.id DESC`
      ),
    ]);

    const historyByDonor = new Map();
    for (const h of donationRows) {
      const list = historyByDonor.get(h.donor_id) || [];
      list.push({
        id: h.id,
        date: formatDisplayDate(h.donation_date),
        location: h.location,
        units: Number(h.units),
      });
      historyByDonor.set(h.donor_id, list);
    }

    res.json({
      donors: donorRows.map((d) => ({
        id: d.id,
        name: d.name,
        bloodType: d.bloodType,
        sex: d.sex,
        birthday: d.birthday ? formatDisplayDate(d.birthday) : '—',
        email: d.email || '—',
        contact: d.contact,
        address: d.address || '—',
        credits: Number(d.credits),
        totalDonations: Number(d.totalDonations),
        lastDonation: d.lastDonation ? formatDisplayDate(d.lastDonation) : '—',
        history: historyByDonor.get(d.pk) || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/donors
router.post('/donors', async (req, res, next) => {
  try {
    const name = cleanText(req.body.name);
    const bloodType = cleanText(req.body.bloodType);
    const sex = cleanText(req.body.sex);
    const birthday = cleanText(req.body.birthday) || null;
    const emailRaw = cleanText(req.body.email);
    const contactRaw = cleanText(req.body.contact);
    const contact = normalizePhone(contactRaw);
    const address = cleanText(req.body.address) || null;

    const fields = {};
    if (!name) fields.name = 'Full name is required.';
    if (!BLOOD_TYPES.includes(bloodType)) fields.bloodType = 'Select a valid blood type.';
    if (!GENDERS.includes(sex)) fields.sex = 'Select sex.';
    if (birthday && (!isValidISODate(birthday) || birthday > todayISO())) {
      fields.birthday = 'Birthday must be a valid date not in the future.';
    }
    if (!contactRaw || !contact) {
      fields.contact = 'Enter a valid contact number (digits only, e.g., 09171234567).';
    }
    if (emailRaw && !isValidEmail(emailRaw)) fields.email = 'Enter a valid email address.';

    if (Object.keys(fields).length) {
      return next(createHttpError(400, Object.values(fields)[0], fields));
    }

    const created = await withTransaction(async (conn) => {
      const { byLabel } = await getBloodTypeMap(conn);
      const bt = byLabel.get(bloodType);
      const donorCode = await nextSequentialCode(conn, 'donors', 'donor_code', 'DR-', 2001);
      await conn.execute(
        `INSERT INTO donors (donor_code, full_name, blood_type_id, sex, birthday, email, contact_number, address, credits, total_donations)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
        [donorCode, name, bt.id, sex, birthday, emailRaw ? emailRaw.toLowerCase() : null, contact, address]
      );
      return {
        id: donorCode,
        name,
        bloodType,
        sex,
        birthday: birthday ? formatDisplayDate(birthday) : '—',
        email: emailRaw ? emailRaw.toLowerCase() : '—',
        contact,
        address: address || '—',
        credits: 0,
        totalDonations: 0,
        lastDonation: '—',
        history: [],
      };
    });

    res.status(201).json({ donor: created });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/donors/:donorCode/donations
router.post('/donors/:donorCode/donations', async (req, res, next) => {
  try {
    const donorCode = cleanText(req.params.donorCode);
    const date = cleanText(req.body.date) || todayISO();
    const location = cleanText(req.body.location);
    const units = Number(req.body.units || 1);

    if (!isValidISODate(date) || date > todayISO()) {
      return next(createHttpError(400, 'Donation date must be a valid date not in the future.'));
    }
    if (!Number.isInteger(units) || units < 1 || units > 2) {
      return next(createHttpError(400, 'Units donated must be 1 or 2.'));
    }
    if (!location) {
      return next(createHttpError(400, 'Please select a donation location.'));
    }

    const result = await withTransaction(async (conn) => {
      const [donorRows] = await conn.execute(
        'SELECT id, donor_code, full_name, blood_type_id, contact_number FROM donors WHERE donor_code = ? LIMIT 1 FOR UPDATE',
        [donorCode]
      );
      const donor = donorRows[0];
      if (!donor) throw createHttpError(404, 'Donor not found.');

      const [bankRows] = await conn.execute(
        'SELECT id, name FROM blood_banks WHERE name = ? LIMIT 1',
        [location]
      );
      const bank = bankRows[0];
      if (!bank) throw createHttpError(400, 'Donation location was not found.');

      const donationCode = await nextSequentialCode(conn, 'donations', 'donation_code', 'DN-', 1001);
      const [insDonation] = await conn.execute(
        `INSERT INTO donations (donation_code, donor_id, blood_type_id, blood_bank_id, donation_date, units, status, recorded_by_user_id)
         VALUES (?, ?, ?, ?, ?, ?, 'completed', ?)`,
        [donationCode, donor.id, donor.blood_type_id, bank.id, date, units, req.user.id]
      );

      // Update donor stats (+10 credits per unit donated)
      await conn.execute(
        `UPDATE donors
         SET total_donations = total_donations + 1,
             credits = credits + ?,
             last_donation_date = GREATEST(COALESCE(last_donation_date, ?), ?)
         WHERE id = ?`,
        [units * 10, date, date, donor.id]
      );

      // Create blood unit bag records (42-day shelf life)
      const expiryDateObj = new Date(`${date}T00:00:00Z`);
      expiryDateObj.setUTCDate(expiryDateObj.getUTCDate() + 42);
      const expiryDate = expiryDateObj.toISOString().slice(0, 10);

      for (let i = 0; i < units; i += 1) {
        const bagNumber = await nextSequentialCode(conn, 'blood_units', 'bag_number', `BG-${donor.blood_type_id}`, 100 + i);
        await conn.execute(
          `INSERT INTO blood_units (bag_number, blood_type_id, donation_id, blood_bank_id, collected_date, expiry_date, status)
           VALUES (?, ?, ?, ?, ?, ?, 'Available')`,
          [bagNumber, donor.blood_type_id, insDonation.insertId, bank.id, date, expiryDate]
        );
      }

      return {
        id: donationCode,
        donorId: donor.donor_code,
        donorName: donor.full_name,
        date: formatDisplayDate(date),
        location: bank.name,
        units,
      };
    });

    res.status(201).json({ donation: result });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/patients
router.get('/patients', async (_req, res, next) => {
  try {
    const [patientRows, reqRows] = await Promise.all([
      query(
        `SELECT p.id AS pk, p.patient_code AS id, p.full_name AS name, bt.label AS bloodType,
                p.sex, p.birthday, p.email, p.contact_number AS contact, p.address, p.illness_history AS illness
         FROM patients p
         JOIN blood_types bt ON bt.id = p.blood_type_id
         ORDER BY p.id DESC`
      ),
      query(
        `SELECT patient_id, request_code AS id, requested_at, units, units_received, status
         FROM blood_requests
         WHERE patient_id IS NOT NULL
         ORDER BY requested_at DESC, id DESC`
      ),
    ]);

    const historyByPatient = new Map();
    for (const r of reqRows) {
      const list = historyByPatient.get(r.patient_id) || [];
      list.push({
        id: r.id,
        date: formatDisplayDate(r.requested_at),
        unitsNeeded: Number(r.units),
        unitsReceived: Number(r.units_received || 0),
        status: r.status,
      });
      historyByPatient.set(r.patient_id, list);
    }

    res.json({
      patients: patientRows.map((p) => ({
        id: p.id,
        name: p.name,
        bloodType: p.bloodType,
        sex: p.sex,
        birthday: p.birthday ? formatDisplayDate(p.birthday) : '—',
        email: p.email || '—',
        contact: p.contact,
        address: p.address || '—',
        illness: p.illness || '—',
        history: historyByPatient.get(p.pk) || [],
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/patients
router.post('/patients', async (req, res, next) => {
  try {
    const name = cleanText(req.body.name);
    const bloodType = cleanText(req.body.bloodType);
    const sex = cleanText(req.body.sex);
    const birthday = cleanText(req.body.birthday) || null;
    const emailRaw = cleanText(req.body.email);
    const contactRaw = cleanText(req.body.contact);
    const contact = normalizePhone(contactRaw);
    const address = cleanText(req.body.address) || null;
    const illness = cleanText(req.body.illness) || null;

    const fields = {};
    if (!name) fields.name = 'Full name is required.';
    if (!BLOOD_TYPES.includes(bloodType)) fields.bloodType = 'Select a valid blood type.';
    if (!GENDERS.includes(sex)) fields.sex = 'Select sex.';
    if (birthday && (!isValidISODate(birthday) || birthday > todayISO())) {
      fields.birthday = 'Birthday must be a valid date not in the future.';
    }
    if (!contactRaw || !contact) {
      fields.contact = 'Enter a valid contact number (digits only, e.g., 09171234567).';
    }
    if (emailRaw && !isValidEmail(emailRaw)) fields.email = 'Enter a valid email address.';

    if (Object.keys(fields).length) {
      return next(createHttpError(400, Object.values(fields)[0], fields));
    }

    const created = await withTransaction(async (conn) => {
      const { byLabel } = await getBloodTypeMap(conn);
      const bt = byLabel.get(bloodType);
      const patientCode = await nextSequentialCode(conn, 'patients', 'patient_code', 'PT-', 4001);
      await conn.execute(
        `INSERT INTO patients (patient_code, full_name, blood_type_id, sex, birthday, email, contact_number, address, illness_history)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [patientCode, name, bt.id, sex, birthday, emailRaw ? emailRaw.toLowerCase() : null, contact, address, illness]
      );
      return {
        id: patientCode,
        name,
        bloodType,
        sex,
        birthday: birthday ? formatDisplayDate(birthday) : '—',
        email: emailRaw ? emailRaw.toLowerCase() : '—',
        contact,
        address: address || '—',
        illness: illness || '—',
        history: [],
      };
    });

    res.status(201).json({ patient: created });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/patients/:patientCode/requests
router.post('/patients/:patientCode/requests', async (req, res, next) => {
  try {
    const patientCode = cleanText(req.params.patientCode);
    const units = Number(req.body.units || 1);
    if (!Number.isInteger(units) || units < 1 || units > 10) {
      return next(createHttpError(400, 'Units must be a whole number from 1 to 10.'));
    }

    const result = await withTransaction(async (conn) => {
      const [rows] = await conn.execute(
        `SELECT p.id, p.user_id, p.full_name, p.blood_type_id, p.sex, p.birthday, p.email, p.contact_number, p.address,
                bt.label AS blood_type
         FROM patients p
         JOIN blood_types bt ON bt.id = p.blood_type_id
         WHERE p.patient_code = ? LIMIT 1`,
        [patientCode]
      );
      const p = rows[0];
      if (!p) throw createHttpError(404, 'Patient not found.');

      const [bankRows] = await conn.execute('SELECT id FROM blood_banks WHERE is_active = 1 ORDER BY id LIMIT 1');
      const requestCode = await nextSequentialCode(conn, 'blood_requests', 'request_code', 'RQ-', 5001);
      const [ins] = await conn.execute(
        `INSERT INTO blood_requests (
           request_code, patient_id, requested_by_user_id, request_for,
           patient_name, birth_date, sex, patient_blood_type, contact_number, email, address,
           blood_type_id, component, units, units_received, urgency, blood_bank_id, status
         ) VALUES (?, ?, ?, 'Myself', ?, ?, ?, ?, ?, ?, ?, ?, 'Whole blood', ?, 0, 'Routine', ?, 'Pending')`,
        [
          requestCode,
          p.id,
          p.user_id,
          p.full_name,
          p.birthday,
          p.sex,
          p.blood_type,
          p.contact_number,
          p.email,
          p.address,
          p.blood_type_id,
          units,
          bankRows[0]?.id || null,
        ]
      );
      await conn.execute(
        `INSERT INTO blood_request_events (request_id, stage_index, stage_label, note, actor_user_id)
         VALUES (?, 0, 'Request Sent', ?, ?)`,
        [ins.insertId, TRACKER_STEPS[0].note, req.user.id]
      );
      return {
        id: requestCode,
        patientName: p.full_name,
        bloodType: p.blood_type,
        units,
        date: formatDisplayDate(todayISO()),
        status: 'Pending',
      };
    });

    res.status(201).json({ request: result });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/donation-offers
router.get('/donation-offers', async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT o.offer_code AS id, CONCAT(o.first_name, ' ', o.last_name) AS name,
              o.contact_number AS contact, o.preferred_date AS preferredDate,
              o.status, o.created_at AS createdAt
       FROM donation_offers o
       ORDER BY o.created_at DESC`
    );
    res.json({ offers: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/contact-messages
router.get('/contact-messages', async (_req, res, next) => {
  try {
    const rows = await query(
      'SELECT id, name, email, subject, message, created_at AS createdAt FROM contact_messages ORDER BY created_at DESC'
    );
    res.json({ messages: rows });
  } catch (err) {
    next(err);
  }
});

export default router;
