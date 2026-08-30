import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('tsec_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    // Default demo user: Admin
    return {
      id: 'USR_ADM',
      username: 'admin',
      role: 'Admin',
      name: 'Dean of Student Welfare (Admin)'
    };
  });

  const [token, setToken] = useState(() => localStorage.getItem('tsec_token') || 'demo-token');

  const login = async (username, password) => {
    const data = await api.login(username, password);
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem('tsec_user', JSON.stringify(data.user));
    localStorage.setItem('tsec_token', data.token);
    return data.user;
  };

  const switchRole = (role) => {
    let mockUser;
    if (role === 'Mentor') {
      mockUser = {
        id: 'USR_MTR',
        username: 'mentor',
        role: 'Mentor',
        name: 'Dr. Archana Patankar (Mentor)',
        mentor_id: 'MTR001'
      };
    } else {
      mockUser = {
        id: 'USR_ADM',
        username: 'admin',
        role: 'Admin',
        name: 'Dean of Student Welfare (Admin)'
      };
    }
    setUser(mockUser);
    localStorage.setItem('tsec_user', JSON.stringify(mockUser));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('tsec_user');
    localStorage.removeItem('tsec_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, switchRole, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
