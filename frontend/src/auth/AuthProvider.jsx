import { useEffect, useState } from 'react';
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

const fetchUser = async (token) => {
  const data = await api('/users', { headers: { Authorization: `Bearer ${token}` } });
  return data.user;
};

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState('');
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem(KEY)));

  // memulihkan sesi saat halaman dibuka
  useEffect(() => {
    const refreshToken = localStorage.getItem(KEY);
    if (!refreshToken) return;

    api('/authentications', jsonRequest('PUT', { refreshToken }))
      .then(async (data) => {
        const profile = await fetchUser(data.accessToken);
        setAccessToken(data.accessToken);
        setUser(profile);
      })
      .catch(() => localStorage.removeItem(KEY))
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await api('/authentications', jsonRequest('POST', { email, password }));
    const profile = await fetchUser(data.accessToken);
    localStorage.setItem(KEY, data.refreshToken);
    setAccessToken(data.accessToken);
    setUser(profile);
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem(KEY);
    try {
      const data = await api('/authentications', jsonRequest('PUT', { refreshToken }));
      await api('/authentications', jsonRequest('DELETE', { refreshToken }, data.accessToken));
    } catch {
      // server tidak terjangkau, tetap keluar di browser
    }
    localStorage.removeItem(KEY);
    setAccessToken('');
    setUser(null);
  };

  return (
    <AuthContext value={{ user, accessToken, isLoading, login, logout }}>
      {children}
    </AuthContext>
  );
}
