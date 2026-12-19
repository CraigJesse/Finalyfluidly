export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NAME_REGEX = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]{1,149}$/;
export const USER_CODE_REGEX = /^(AD|DR-|PT-|FL)[A-Z0-9-]{4,20}$/i;
export const ZIP_REGEX = /^\d{4,6}$/;
export const PHONE_REGEX = /^(09\d{9}|\d{10,13})$/;

export const PASSWORD_RULES = [
  { id: 'length', label: 'Must be 8 to 16 characters long', check: (v) => v.length >= 8 && v.length <= 16 },
  { id: 'special', label: 'At least 1 special character', check: (v) => /[^A-Za-z0-9]/.test(v) },
  { id: 'digit', label: 'At least 1 digit/number', check: (v) => /\d/.test(v) },
];

export function isValidEmail(value) {
  const v = String(value || '').trim();
  return EMAIL_REGEX.test(v);
}

export function isValidPhone(value) {
  const raw = String(value || '').trim();
  if (!raw || /[A-Za-z]/.test(raw)) return false;
  let digits = raw.replace(/[\s\-()+]/g, '');
  if (!/^\d+$/.test(digits)) return false;
  if (digits.startsWith('63') && digits.length === 12) {
    digits = `0${digits.slice(2)}`;
  }
  return PHONE_REGEX.test(digits);
}

export function digitsOnly(value, maxLen) {
  const cleaned = String(value || '').replace(/\D/g, '');
  return maxLen ? cleaned.slice(0, maxLen) : cleaned;
}

export function validateIdentifier(raw) {
  const value = String(raw || '').trim();
  if (!value) return 'Please enter your User ID, email, or phone number.';
  if (value.includes('@')) {
    return isValidEmail(value) ? '' : 'Please enter a valid email address.';
  }
  if (/^[\d\s\-()+]+$/.test(value)) {
    return isValidPhone(value) ? '' : 'Phone number must be digits only (e.g., 09171234567).';
  }
  return USER_CODE_REGEX.test(value)
    ? ''
    : 'Enter a valid User ID (e.g., AD111222333, DR-2001), email, or phone number.';
}

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function calculateAge(birthDate) {
  if (!birthDate || !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return '';
  const today = todayISO();
  let age = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));
  if (today.slice(5) < birthDate.slice(5)) age -= 1;
  return age >= 0 && age <= 125 ? String(age) : '';
}

export function calculateBmi(heightCm, weightKg) {
  const h = parseFloat(heightCm) / 100;
  const w = parseFloat(weightKg);
  return h > 0 && w > 0 ? (w / h ** 2).toFixed(1) : '';
}
