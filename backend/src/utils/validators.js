export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const GENDERS = ['Male', 'Female', 'Other'];
export const REQUEST_STATUSES = ['Pending', 'Approved', 'Processing', 'Fulfilled', 'Cancelled'];
export const COMPONENTS = ['Whole blood', 'Packed red cells', 'Platelets', 'Fresh frozen plasma'];
export const URGENCIES = ['Routine', 'Urgent', 'Emergency'];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NAME_REGEX = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{1,149}$/;
export const USER_CODE_REGEX = /^(AD|DR-|PT-|FL)[A-Z0-9-]{4,20}$/i;
export const PHONE_DIGITS_REGEX = /^(09\d{9}|\d{10,13})$/;
export const ZIP_REGEX = /^\d{4,6}$/;

export function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function isValidEmail(value) {
  const v = cleanText(value);
  return v.length <= 191 && EMAIL_REGEX.test(v);
}

/**
 * Strips spaces/hyphens/parentheses and converts +63/63 prefixes to 09...
 * Returns null if invalid or containing letters.
 */
export function normalizePhone(value) {
  const raw = cleanText(value);
  if (!raw) return '';
  if (/[A-Za-z]/.test(raw)) return null;
  let digits = raw.replace(/[\s\-()+]/g, '');
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith('63') && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  }
  if (!PHONE_DIGITS_REGEX.test(digits)) return null;
  return digits;
}

export function validatePasswordRules(password) {
  const v = typeof password === 'string' ? password : '';
  const length = v.length >= 8 && v.length <= 16;
  const special = /[^A-Za-z0-9]/.test(v);
  const digit = /\d/.test(v);
  return {
    length,
    special,
    digit,
    valid: length && special && digit,
  };
}

export function parseLoginIdentifier(raw) {
  const value = cleanText(raw);
  if (!value) {
    return { type: null, value: '', error: 'Please enter your User ID, email, or phone number.' };
  }
  if (value.includes('@')) {
    if (!isValidEmail(value)) {
      return { type: null, value: '', error: 'Please enter a valid email address.' };
    }
    return { type: 'email', value: value.toLowerCase(), error: null };
  }
  if (/^[\d\s\-()+]+$/.test(value)) {
    const phone = normalizePhone(value);
    if (!phone) {
      return {
        type: null,
        value: '',
        error: 'Phone number must be digits only (e.g., 09171234567).',
      };
    }
    return { type: 'phone', value: phone, error: null };
  }
  if (USER_CODE_REGEX.test(value)) {
    return { type: 'user_code', value: value.toUpperCase(), error: null };
  }
  return {
    type: null,
    value: '',
    error: 'Enter a valid User ID (e.g., AD111222333, DR-2001), email, or phone number.',
  };
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function isValidISODate(value) {
  const v = cleanText(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function calculateAge(birthDate) {
  if (!isValidISODate(birthDate)) return null;
  const today = todayISO();
  let age = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  if (today.slice(5) < birthDate.slice(5)) age -= 1;
  return age >= 0 && age <= 125 ? age : null;
}

export function calculateBmi(heightCm, weightKg) {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0 || w <= 0) return null;
  return Number((w / (h * h)).toFixed(1));
}
