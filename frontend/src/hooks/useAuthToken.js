// src/hooks/useAuthToken.js
import { useState, useEffect, useCallback } from 'react';
import { backendClient } from '../api/backendClient';
import{setToken, getToken } from '../services/tokenStore';
export default function useAuthToken() {
  const [loading, setLoading] = useState(false);

  // 🔹 Refresca el token al montar (si existe cookie HttpOnly)
  const refresh = useCallback(async () => {
    try {
      const res = await backendClient.get('auth/refresh');
      if (res?.accessToken) {
        setToken(res.accessToken);
        backendClient.setGlobalHeader('Authorization', `Bearer ${res.accessToken}`);
        return res.accessToken;
      }
    } catch (err) {
      console.warn('No se pudo refrescar el token', {
       err
      });
    }
    setToken(null);
    return null;
  }, []);

  // 🔹 Login
  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const res = await backendClient.post('auth/login', { email, password });
      if (!res?.accessToken) throw new Error('No access token in response');
      setToken(res?.accessToken || null);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 Logout
  const logout = useCallback(async () => {
    try {
      await backendClient.post('auth/logout');
    } catch (err) {
      console.error('Error logging out', { err });
    }
    setToken(null);
  }, []);

  // 🔹 Cabecera lista para usar en el ApiClient
  const getAuthHeader = useCallback(() => {
    const accessToken = getToken();
    return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
  }, []);

  // 🔹 Refresca al montar la app
  useEffect(() => {
    refresh();
  }, [refresh]);

  return { getToken, login, logout, refresh, getAuthHeader, loading };
}
