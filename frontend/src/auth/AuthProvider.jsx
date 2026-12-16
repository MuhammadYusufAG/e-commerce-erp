import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { api } from '../api/client.js';
import { AuthContext } from './auth-context.js';

const KEY = 'refreshToken';

const jsonRequest = (method, body, token) => ({
  method,
  headers: {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  },
  body: JSON.stringify(body),
});

const refreshAccess = () => api('/authentications', jsonRequest('PUT', { refreshToken: localStorage.getItem(KEY) }));

const fetchUser = async (token) => {
  const data = await api('/users', { headers: { Authorization: `Bearer ${token}` } });
  return data.user;
};

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem(KEY)));
  const tokenRef = useRef('');

  // memulihkan sesi saat halaman dibuka
  useEffect(() => {
    if (!localStorage.getItem(KEY)) return;

    refreshAccess()
      .then(async (data) => {
        tokenRef.current = data.accessToken;
        setUser(await fetchUser(data.accessToken));
      })
      .catch(() => localStorage.removeItem(KEY))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await api('/authentications', jsonRequest('POST', { email, password }));
    const profile = await fetchUser(data.accessToken);
    localStorage.setItem(KEY, data.refreshToken);
    tokenRef.current = data.accessToken;
    setUser(profile);
    // dikembalikan supaya halaman Masuk bisa mengarahkan admin ke /admin
    return profile;
  };

  // Daftar akun baru, lalu langsung masuk dengan email dan password yang sama
  const register = async (form) => {
    await api('/users', jsonRequest('POST', form));
    await login(form.email, form.password);
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem(KEY);
    try {
      const data = await refreshAccess();
      await api('/authentications', jsonRequest('DELETE', { refreshToken }, data.accessToken));
    } catch {
      // server tidak terjangkau, tetap keluar di browser
    }
    localStorage.removeItem(KEY);
    tokenRef.current = '';
    setUser(null);
  };

  // api untuk halaman yang butuh login, token diperpanjang otomatis
  const authApi = useCallback(async (path, options = {}) => {
    const request = () => api(path, {
      ...options,
      headers: { ...options.headers, Authorization: `Bearer ${tokenRef.current}` },
    });

    try {
      return await request();
    } catch (err) {
      if (err.status !== 401) throw err;
      const data = await refreshAccess();
      tokenRef.current = data.accessToken;
      return request();
    }
  }, []);

  // simpan profil, lalu pakai data terbaru dari server
  const updateProfile = async (changes) => {
    const data = await authApi('/users', jsonRequest('PATCH', changes));
    setUser(data.user);
  };

  return (
    <AuthContext value={{ user, isLoading, login, register, logout, authApi, updateProfile }}>
      {children}
    </AuthContext>
  );
}
