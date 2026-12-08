import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, loginAsGuest } from '../lib/api.js';
import { LOCAL_MODE } from '../lib/runtime.js';
import { clearGuestData, readGuestFlag } from '../lib/guest.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.get('/auth/me');
      setUser(data.user);
      setSettings(data.settings);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = useCallback(async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setUser(data.user);
    try {
      const me = await api.get('/auth/me');
      setSettings(me.settings);
    } catch {
      /* settings are optional at this point */
    }
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api.post('/auth/register', payload);
    setUser(data.user);
    try {
      const me = await api.get('/auth/me');
      setSettings(me.settings);
    } catch {
      /* ignore */
    }
    return data.user;
  }, []);

  const guestLogin = useCallback(async () => {
    const user = await loginAsGuest();
    setUser(user);
    try {
      const me = await api.get('/auth/me');
      setSettings(me.settings);
    } catch {
      /* guest settings are defaults */
    }
    return user;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (!LOCAL_MODE && readGuestFlag()) await clearGuestData();
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      setSettings(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, settings, setSettings, loading, login, register, guestLogin, logout, refresh, setUser }),
    [user, settings, loading, login, register, guestLogin, logout, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
