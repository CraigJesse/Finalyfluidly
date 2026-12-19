import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { query, withTransaction } from '../config/db.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { createHttpError } from '../middleware/errorHandler.js';
import { generateUserCode } from '../utils/codes.js';
import {
  NAME_REGEX,
  cleanText,
  isValidEmail,
  normalizePhone,
  parseLoginIdentifier,
  validatePasswordRules,
} from '../utils/validators.js';

const router = express.Router();

export async function buildAuthUser(connOrQuery, userId) {
  const exec = typeof connOrQuery === 'function'
    ? connOrQuery
    : async (sql, params) => (await connOrQuery.execute(sql, params))[0];

  const users = await exec(
    `SELECT u.id, u.user_code, u.role, u.full_name, u.email, u.phone,
            u.is_active, u.profile_completed,
            bt.label AS blood_type,
            d.id AS donor_pk, d.donor_code, d.credits AS donor_credits, d.total_donations,
            p.id AS patient_pk, p.patient_code
     FROM users u
     LEFT JOIN user_profiles up ON up.user_id = u.id
     LEFT JOIN blood_types bt ON bt.id = up.blood_type_id
     LEFT JOIN donors d ON d.user_id = u.id
     LEFT JOIN patients p ON p.user_id = u.id
     WHERE u.id = ?
     LIMIT 1`,
    [userId]
  );
  const u = users[0];
  if (!u) return null;

  return {
    id: u.id,
    userId: u.user_code,
    role: u.role,
    name: u.full_name,
    fullName: u.full_name,
    email: u.email,
    phone: u.phone,
    isActive: Boolean(u.is_active),
    profileCompleted: Boolean(u.profile_completed),
    bloodType: u.blood_type || null,
    donorId: u.donor_code || null,
    credits: Number(u.donor_credits || 0),
    totalDonations: Number(u.total_donations || 0),
    patientId: u.patient_code || null,
  };
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  try {
    const mode = req.body.mode === 'phone' ? 'phone' : 'email';
    const fullName = cleanText(req.body.fullName);
    const rawEmail = cleanText(req.body.email);
    const rawPhone = cleanText(req.body.phone);
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const confirmPassword = typeof req.body.confirmPassword === 'string' ? req.body.confirmPassword : password;

    const fields = {};

    if (!fullName || !NAME_REGEX.test(fullName)) {
      fields.fullName = 'Please enter a valid full name (letters and spaces only, min 2 characters).';
    }

    let email = null;
    if (mode === 'email') {
      if (!rawEmail || !isValidEmail(rawEmail)) {
        fields.email = 'Please enter a valid email address (e.g., name@gmail.com).';
      } else {
        email = rawEmail.toLowerCase();
      }
    } else if (rawEmail) {
      if (!isValidEmail(rawEmail)) {
        fields.email = 'Please enter a valid email address.';
      } else {
        email = rawEmail.toLowerCase();
      }
    }

    let phone = null;
    if (mode === 'phone') {
      const normalized = normalizePhone(rawPhone);
      if (!normalized) {
        fields.phone = 'Enter a valid phone number using digits only (e.g., 09171234567).';
      } else {
        phone = normalized;
      }
    } else if (rawPhone) {
      const normalized = normalizePhone(rawPhone);
      if (!normalized) {
        fields.phone = 'Phone number must contain digits only (e.g., 09171234567).';
      } else {
        phone = normalized;
      }
    }

    if (!email && !phone) {
      fields.contact = 'Please provide at least an email address or phone number.';
    }

    const rules = validatePasswordRules(password);
    if (!rules.valid) {
      fields.password = 'Password must be 8–16 characters and include at least 1 number and 1 special character.';
    }
    if (password !== confirmPassword) {
      fields.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(fields).length > 0) {
      return next(createHttpError(400, Object.values(fields)[0], fields));
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const createdUserId = await withTransaction(async (conn) => {
      if (email) {
        const [dupEmail] = await conn.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
        if (dupEmail.length) {
          throw createHttpError(409, 'An account with this email already exists.', {
            email: 'This email is already registered.',
          });
        }
      }
      if (phone) {
        const [dupPhone] = await conn.execute('SELECT id FROM users WHERE phone = ? LIMIT 1', [phone]);
        if (dupPhone.length) {
          throw createHttpError(409, 'An account with this phone number already exists.', {
            phone: 'This phone number is already registered.',
          });
        }
      }

      // Link to an existing admin-created donor or patient record if email/phone matches
      let matchedDonor = null;
      let matchedPatient = null;
      if (email || phone) {
        const [donorRows] = await conn.execute(
          `SELECT id, donor_code, blood_type_id, sex, birthday, email, contact_number, address
           FROM donors
           WHERE user_id IS NULL AND (
             (? IS NOT NULL AND LOWER(email) = ?) OR
             (? IS NOT NULL AND REPLACE(REPLACE(REPLACE(contact_number, ' ', ''), '-', ''), '+', '') = ?)
           )
           LIMIT 1`,
          [email, email, phone, phone]
        );
        matchedDonor = donorRows[0] || null;

        const [patientRows] = await conn.execute(
          `SELECT id, patient_code, blood_type_id, sex, birthday, email, contact_number, address
           FROM patients
           WHERE user_id IS NULL AND (
             (? IS NOT NULL AND LOWER(email) = ?) OR
             (? IS NOT NULL AND REPLACE(REPLACE(REPLACE(contact_number, ' ', ''), '-', ''), '+', '') = ?)
           )
           LIMIT 1`,
          [email, email, phone, phone]
        );
        matchedPatient = patientRows[0] || null;
      }

      const role = matchedDonor ? 'donor' : 'patient';
      const userCode = matchedDonor
        ? matchedDonor.donor_code
        : matchedPatient
          ? matchedPatient.patient_code
          : generateUserCode(role);

      const [result] = await conn.execute(
        `INSERT INTO users (user_code, role, full_name, email, phone, password_hash, is_active, profile_completed)
         VALUES (?, ?, ?, ?, ?, ?, 1, 0)`,
        [userCode, role, fullName, email, phone, passwordHash]
      );
      const userId = result.insertId;

      if (matchedDonor) {
        await conn.execute('UPDATE donors SET user_id = ? WHERE id = ?', [userId, matchedDonor.id]);
      }
      if (matchedPatient) {
        await conn.execute('UPDATE patients SET user_id = ? WHERE id = ?', [userId, matchedPatient.id]);
      }

      const nameParts = fullName.split(/\s+/);
      const firstName = nameParts[0] || '';
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
      const linked = matchedDonor || matchedPatient;

      await conn.execute(
        `INSERT INTO user_profiles (
           user_id, first_name, last_name, birthday, gender, blood_type_id,
           phone_primary, email_primary, current_street
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          firstName,
          lastName,
          linked?.birthday || null,
          linked?.sex || null,
          linked?.blood_type_id || null,
          phone || normalizePhone(linked?.contact_number) || null,
          email || linked?.email || null,
          linked?.address || null,
        ]
      );

      return userId;
    });

    const user = await buildAuthUser(query, createdUserId);
    const token = signToken({ id: user.id, role: user.role, user_code: user.userId });

    return res.status(201).json({ token, user });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const rawIdentifier = cleanText(req.body.userId || req.body.identifier || req.body.email);
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    const parsed = parseLoginIdentifier(rawIdentifier);
    if (parsed.error) {
      return next(createHttpError(400, parsed.error, { userId: parsed.error }));
    }
    if (!password) {
      return next(createHttpError(400, 'Please enter your password.', { password: 'Password is required.' }));
    }

    const col = parsed.type === 'email' ? 'email' : parsed.type === 'phone' ? 'phone' : 'user_code';
    const lookupSql =
      parsed.type === 'phone'
        ? `SELECT id, user_code, role, full_name, email, phone, password_hash, is_active
           FROM users
           WHERE REPLACE(REPLACE(REPLACE(COALESCE(phone, ''), ' ', ''), '-', ''), '+', '') = ?
           LIMIT 1`
        : `SELECT id, user_code, role, full_name, email, phone, password_hash, is_active
           FROM users
           WHERE ${col} = ?
           LIMIT 1`;

    const rows = await query(lookupSql, [parsed.value]);
    const account = rows[0];
    if (!account) {
      return next(createHttpError(401, 'Invalid login credentials. Please check your User ID, email, or phone and password.'));
    }
    if (!account.is_active) {
      return next(createHttpError(403, 'This account is currently deactivated. Please contact the administrator.'));
    }

    const matches = await bcrypt.compare(password, account.password_hash);
    if (!matches) {
      return next(createHttpError(401, 'Invalid login credentials. Please check your User ID, email, or phone and password.'));
    }

    const user = await buildAuthUser(query, account.id);
    const token = signToken(account);
    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await buildAuthUser(query, req.user.id);
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res, next) => {
  try {
    const parsed = parseLoginIdentifier(req.body.identifier);
    if (parsed.error) {
      return next(createHttpError(400, parsed.error, { identifier: parsed.error }));
    }

    const col = parsed.type === 'email' ? 'email' : parsed.type === 'phone' ? 'phone' : 'user_code';
    const rows = await query(`SELECT id, user_code FROM users WHERE ${col} = ? LIMIT 1`, [parsed.value]);
    const account = rows[0];

    let resetToken = null;
    if (account) {
      resetToken = crypto.randomBytes(4).toString('hex').toUpperCase();
      const tokenHash = await bcrypt.hash(resetToken, 8);
      await query(
        `INSERT INTO password_resets (user_id, token_hash, expires_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))`,
        [account.id, tokenHash]
      );
    }

    return res.json({
      message: 'If an account matches that detail, a reset code has been generated. Enter it below to set a new password.',
      // Returned in development so local testers can complete password reset without SMTP
      ...(process.env.NODE_ENV !== 'production' && resetToken ? { devResetCode: resetToken } : {}),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res, next) => {
  try {
    const parsed = parseLoginIdentifier(req.body.identifier);
    const resetCode = cleanText(req.body.resetCode).toUpperCase();
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

    if (parsed.error) return next(createHttpError(400, parsed.error));
    if (!resetCode) return next(createHttpError(400, 'Please enter the reset code.'));
    if (!validatePasswordRules(newPassword).valid) {
      return next(createHttpError(400, 'Password must be 8–16 characters and include at least 1 number and 1 special character.'));
    }

    const col = parsed.type === 'email' ? 'email' : parsed.type === 'phone' ? 'phone' : 'user_code';
    const users = await query(`SELECT id FROM users WHERE ${col} = ? LIMIT 1`, [parsed.value]);
    const account = users[0];
    if (!account) return next(createHttpError(400, 'Invalid reset request.'));

    const resets = await query(
      `SELECT id, token_hash FROM password_resets
       WHERE user_id = ? AND used_at IS NULL AND expires_at > NOW()
       ORDER BY id DESC LIMIT 3`,
      [account.id]
    );

    let matchedReset = null;
    for (const r of resets) {
      if (await bcrypt.compare(resetCode, r.token_hash)) {
        matchedReset = r;
        break;
      }
    }
    if (!matchedReset) {
      return next(createHttpError(400, 'Reset code is invalid or expired.'));
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await withTransaction(async (conn) => {
      await conn.execute('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, account.id]);
      await conn.execute('UPDATE password_resets SET used_at = NOW() WHERE id = ?', [matchedReset.id]);
    });

    return res.json({ message: 'Your password has been reset. You can now log in.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
