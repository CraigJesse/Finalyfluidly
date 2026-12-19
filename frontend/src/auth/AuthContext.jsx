import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { TOKEN_KEY } from '../lib/api.js';

const USER_KEY = 'fluidly_auth_user';
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistSession(token, user) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* storage unavailable */
  }
}

function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem('fluidly-admin-user');
    localStorage.removeItem('fluidly_user');
    localStorage.removeItem('fluidly_profile');
    localStorage.removeItem('fluidly-request');
  } catch {
    /* ignore */
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(readStoredUser);
  const [loading, setLoading] = useState(() => {
    try {
      return Boolean(localStorage.getItem(TOKEN_KEY));
    } catch {
      return false;
    }
  });

  const setUser = useCallback((nextUser) => {
    setUserState(nextUser);
    try {
      if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      else localStorage.removeItem(USER_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUserState(null);
    setLoading(false);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = (() => {
      try {
        return localStorage.getItem(TOKEN_KEY);
      } catch {
        return null;
      }
    })();
    if (!token) {
      setUserState(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      persistSession(token, data.user);
      setUserState(data.user);
      return data.user;
    } catch (err) {
      if (err?.response?.status === 401) {
        clearSession();
        setUserState(null);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = (() => {
      try {
        return localStorage.getItem(TOKEN_KEY);
      } catch {
        return null;
      }
    })();
    if (!token) return undefined;

    api.get('/auth/me')
      .then(({ data }) => {
        if (!active) return;
        persistSession(token, data.user);
        setUserState(data.user);
      })
      .catch((err) => {
        if (!active) return;
        if (err?.response?.status === 401) {
          clearSession();
          setUserState(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (userId, password) => {
    const { data } = await api.post('/auth/login', { userId, password });
    persistSession(data.token, data.user);
    setUserState(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    persistSession(data.token, data.user);
    setUserState(data.user);
    return data.user;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        refreshUser,
        setUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
