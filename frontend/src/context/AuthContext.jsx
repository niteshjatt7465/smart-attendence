import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as loginApi, getMe } from '@/services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('smartface_user'));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('smartface_token');
    localStorage.removeItem('smartface_user');
    setUser(null);
  }, []);

  const login = async (email, password, role) => {
    const { data } = await loginApi(email, password, role);
    localStorage.setItem('smartface_token', data.token);
    localStorage.setItem('smartface_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  useEffect(() => {
    const token = localStorage.getItem('smartface_token');
    if (!token) {
      setLoading(false);
      return;
    }
    getMe()
      .then(({ data }) => setUser(data.user))
      .catch(logout)
      .finally(() => setLoading(false));
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
