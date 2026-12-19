import express from 'express';
import { checkDbConnection, query } from '../config/db.js';
import { createHttpError } from '../middleware/errorHandler.js';
import { cleanText, isValidEmail } from '../utils/validators.js';

const router = express.Router();

// GET /api/health
router.get('/health', async (_req, res) => {
  try {
    await checkDbConnection();
    res.json({ ok: true, database: 'connected', service: 'fluidly-api' });
  } catch (err) {
    res.status(503).json({ ok: false, database: 'disconnected', error: err.message });
  }
});

// GET /api/blood-types
router.get('/blood-types', async (_req, res, next) => {
  try {
    const rows = await query('SELECT id, slug, label, name, low_stock_threshold FROM blood_types ORDER BY id');
    res.json({ bloodTypes: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/blood-banks
router.get('/blood-banks', async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT id, name, city, address, latitude AS lat, longitude AS lng, contact_number AS contactNumber
       FROM blood_banks
       WHERE is_active = 1
       ORDER BY name`
    );
    res.json({
      bloodBanks: rows.map((b) => ({ ...b, lat: Number(b.lat), lng: Number(b.lng) })),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/blood-drives
router.get('/blood-drives', async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT id, title, place, drive_date AS date, time_range AS time, slots_left AS slots
       FROM blood_drives
       WHERE is_active = 1 AND drive_date >= CURDATE()
       ORDER BY drive_date ASC
       LIMIT 10`
    );
    res.json({ drives: rows });
  } catch (err) {
    next(err);
  }
});

// GET /api/blood-needs
router.get('/blood-needs', async (_req, res, next) => {
  try {
    const rows = await query(
      `SELECT bn.id, bn.kind, bn.name, bt.label AS type, bn.pints, bn.urgency, bn.area, bn.status
       FROM blood_needs bn
       JOIN blood_types bt ON bt.id = bn.blood_type_id
       WHERE bn.status = 'Open'
       ORDER BY FIELD(bn.urgency, 'Emergency', 'Urgent', 'Routine'), bn.created_at DESC`
    );
    res.json({ needs: rows });
  } catch (err) {
    next(err);
  }
});

// POST /api/contact
router.post('/contact', async (req, res, next) => {
  try {
    const name = cleanText(req.body.name);
    const email = cleanText(req.body.email);
    const subject = cleanText(req.body.subject);
    const message = cleanText(req.body.message);

    const fields = {};
    if (!name || name.length < 2) fields.name = 'Please enter your name.';
    if (!email || !isValidEmail(email)) fields.email = 'Please enter a valid email address.';
    if (!subject || subject.length < 2) fields.subject = 'Please enter a subject.';
    if (!message || message.length < 10) fields.message = 'Message must be at least 10 characters long.';

    if (Object.keys(fields).length) {
      return next(createHttpError(400, Object.values(fields)[0], fields));
    }

    const result = await query(
      `INSERT INTO contact_messages (name, email, subject, message)
       VALUES (?, ?, ?, ?)`,
      [name, email.toLowerCase(), subject, message]
    );

    res.status(201).json({ id: result.insertId, message: 'Thank you! Your message has been received.' });
  } catch (err) {
    next(err);
  }
});

export default router;
