import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('shipman_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('shipman_token'));
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('shipman_token')));

  const saveSession = useCallback((newToken, newUser) => {
    localStorage.setItem('shipman_token', newToken);
    localStorage.setItem('shipman_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem('shipman_token');
    localStorage.removeItem('shipman_user');
    setToken(null);
    setUser(null);
    setNotifications([]);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem('shipman_token');
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      const fetchedUser = data?.data?.user;
      if (fetchedUser) {
        localStorage.setItem('shipman_user', JSON.stringify(fetchedUser));
        setUser(fetchedUser);
        setNotifications(data?.data?.notifications || []);
      }
      return fetchedUser;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const sendOtp = async ({ countryCode = '+91', mobileNumber }) => {
    const { data } = await api.post('/auth/send-otp', { countryCode, mobileNumber });
    return data.data;
  };

  const verifyOtp = async ({ countryCode = '+91', mobileNumber, otp, fullName }) => {
    const { data } = await api.post('/auth/verify-otp', {
      countryCode,
      mobileNumber,
      otp,
      fullName: fullName || undefined,
    });
    saveSession(data.data.token, data.data.user);
    return data.data;
  };

  const adminLogin = async ({ email, password }) => {
    const { data } = await api.post('/auth/admin-login', { email, password });
    saveSession(data.data.token, data.data.user);
    return data.data.user;
  };

  const login = async ({ email, password, portal = 'customer' }) => {
    const { data } = await api.post('/auth/login', { email, password, portal });
    saveSession(data.data.token, data.data.user);
    return data.data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data.data.token, data.data.user);
    return data.data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore network error on logout
    }
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        notifications,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        isCustomer: user?.role === 'customer',
        sendOtp,
        verifyOtp,
        adminLogin,
        login,
        register,
        logout,
        refreshProfile,
        setNotifications,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
