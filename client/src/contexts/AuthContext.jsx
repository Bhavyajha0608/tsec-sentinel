import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('tsec_sentinel_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      if (token) {
        try {
          const res = await api.getMe();
          setUser(res.user);
        } catch (err) {
          console.error('Auth verification failed:', err);
          logout();
        }
      } else {
        // Auto-login as demo Admin by default for seamless hackathon review if preferred, or leave unauthenticated
        const savedUser = localStorage.getItem('tsec_sentinel_user');
        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
          } catch (e) {}
        }
      }
      setLoading(false);
    }
    checkAuth();
  }, [token]);

  const login = async (username, password) => {
    const res = await api.login(username, password);
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('tsec_sentinel_token', res.token);
    localStorage.setItem('tsec_sentinel_user', JSON.stringify(res.user));
    return res.user;
  };

  const loginDemo = async (role = 'Admin') => {
    if (role === 'Admin') {
      return login('admin', 'admin123');
    } else {
      return login('mentor', 'mentor123');
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('tsec_sentinel_token');
    localStorage.removeItem('tsec_sentinel_user');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, loginDemo, logout, isAdmin: user?.role === 'Admin' }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
