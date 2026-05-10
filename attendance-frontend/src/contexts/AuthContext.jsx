import { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]             = useState(null);
  const [loading, setLoading]       = useState(true);   // initial auth check
  const [transitioning, setTransitioning] = useState(false); // login/logout transition

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) fetchMe();
    else setLoading(false);
  }, []);

  const fetchMe = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
    } catch {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setTransitioning(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      // Tahan loading screen sebentar agar transisi terasa smooth
      await new Promise((r) => setTimeout(r, 800));
      setUser(data.user);
      return data;
    } finally {
      setTransitioning(false);
    }
  };

  const logout = async () => {
    setTransitioning(true);
    try {
      await api.post('/auth/logout');
      await new Promise((r) => setTimeout(r, 500));
    } catch {
      // tetap logout meski request gagal
    } finally {
      localStorage.removeItem('token');
      setUser(null);
      setTransitioning(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, transitioning, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);