/* Data is kept in localStorage (demo only – no real backend). */

export const STORAGE_KEYS = {
  user: "fluidly_user",
  profile: "fluidly_profile",
};

export function loadJSON(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {};
  }
}

export function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

/** Generates an ID like "AD123456789". */
export function generateUserId() {
  const digits = Math.floor(100000000 + Math.random() * 900000000);
  return `AD${digits}`;
}
