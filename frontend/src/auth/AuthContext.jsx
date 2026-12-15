import { createContext, useContext, useState } from 'react';
import { ADMIN_ACCOUNT } from './credentials.js';

/* ------------------------------------------------------------------
   AUTH (demo)

   Keeps the signed-in admin in React state and in sessionStorage, so a
   page refresh keeps you logged in but closing the tab logs you out.
------------------------------------------------------------------- */

const STORAGE_KEY = 'fluidly-admin-user';
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  // Returns true when the User ID and password are the admin's
  const login = (userId, password) => {
    const ok =
      userId.trim().toUpperCase() === ADMIN_ACCOUNT.userId && password === ADMIN_ACCOUNT.password;
    if (!ok) return false;

    const signedIn = { userId: ADMIN_ACCOUNT.userId, name: ADMIN_ACCOUNT.name, role: ADMIN_ACCOUNT.role };
    setUser(signedIn);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(signedIn));
    } catch {
      /* storage unavailable: stay logged in for this page load only */
    }
    return true;
  };

  const logout = () => {
    setUser(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
