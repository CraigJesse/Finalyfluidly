/* Route paths shared by the admin portal, public site, and login flow */

export const ADMIN_HOME = '/admin';
export const LOGIN_PATH = '/login';
export const SIGNUP_PATH = '/signup';
export const PROFILE_PATH = '/profile';
export const PROFILE_SETUP_PATH = '/profile-setup';

export function getHomePathForRole(role) {
  if (role === 'admin') return ADMIN_HOME;
  return '/';
}
