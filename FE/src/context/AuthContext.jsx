import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';
import {
  clearAuthState,
  getAuthToken,
  getCurrentUser,
  saveAuthSession,
  saveCurrentUser,
} from '../utils/storage';


const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getAuthToken());
  const [user, setUser] = useState(() => getCurrentUser());
  const [loading, setLoading] = useState(() => Boolean(getAuthToken()));

  const logout = useCallback(async () => {
    try {
      if (getAuthToken()) {
        await api.post('/api/auth/logout');
      }
    } catch {
      // Ignore logout endpoint failure on client cleanup
    } finally {
      clearAuthState();
      setToken(null);
      setUser(null);
    }
  }, []);

  // Verify existing JWT session on initial mount
  useEffect(() => {
    let mounted = true;

    async function verifySession() {
      const storedToken = getAuthToken();
      if (!storedToken) {
        if (mounted) {
          setToken(null);
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const { data } = await api.get('/api/auth/me');
        if (mounted && data?.user) {
          saveCurrentUser(data.user);
          setUser(data.user);
          setToken(storedToken);
        }
      } catch {
        if (mounted) {
          clearAuthState();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    verifySession();

    const handleUnauthorized = () => {
      clearAuthState();
      setToken(null);
      setUser(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => {
      mounted = false;
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = useCallback(async (identifier, password) => {
    const { data } = await api.post('/api/auth/login', { identifier, password });
    if (!data?.token || !data?.user) {
      throw new Error('Authentication failed: invalid server response');
    }
    saveAuthSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, email, userId, password }) => {
    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    };
    if (userId && userId.trim()) {
      payload.userId = userId.trim().toUpperCase();
    }

    const { data } = await api.post('/api/auth/register', payload);
    if (!data?.token || !data?.user) {
      throw new Error('Registration failed: invalid server response');
    }
    saveAuthSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const { data } = await api.patch('/api/auth/me', updates);
    if (data?.user) {
      saveCurrentUser(data.user);
      setUser(data.user);
    }
    return data?.user;
  }, []);

  const value = {
    token,
    user,
    loading,
    isAuthenticated: Boolean(token && user),
    login,
    register,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
