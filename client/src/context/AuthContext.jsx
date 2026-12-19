// Author: Kanak

import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) return JSON.parse(stored);
      const defaultUser = {
        id: 'user_seeker_demo',
        name: 'Rahul Sharma',
        email: 'seeker@demo.com',
        role: 'jobseeker',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      };
      localStorage.setItem('user', JSON.stringify(defaultUser));
      localStorage.setItem('token', 'demo_jwt_token_123');
      return defaultUser;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => {
    const t = localStorage.getItem('token') || 'demo_jwt_token_123';
    axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    return t;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Already loaded synchronously, just turn off loading state
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      const { token: t, user: u } = res.data;
      localStorage.setItem('token', t);
      localStorage.setItem('user', JSON.stringify(u));
      axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
      setToken(t);
      setUser(u);
      return u;
    } catch (err) {
      if (err?.code === 'ERR_NETWORK' || !err.response) {
        const registeredUsers = JSON.parse(localStorage.getItem('app_registered_users') || '[]');
        const existing = registeredUsers.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );

        const mockUser = existing || {
          id: 'mock_' + Date.now(),
          name: email.split('@')[0] || 'Demo User',
          email,
          role: email.includes('employer') ? 'employer' : 'jobseeker',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        };
        const mockToken = 'mock_jwt_token_' + Date.now();
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        axios.defaults.headers.common['Authorization'] = `Bearer ${mockToken}`;
        setToken(mockToken);
        setUser(mockUser);
        return mockUser;
      }
      throw err;
    }
  };

  const register = async (data) => {
    try {
      const res = await axios.post(`${API}/auth/register`, data);
      const { token: t, user: u } = res.data;
      localStorage.setItem('token', t);
      localStorage.setItem('user', JSON.stringify(u));
      const registeredUsers = JSON.parse(localStorage.getItem('app_registered_users') || '[]');
      localStorage.setItem('app_registered_users', JSON.stringify([...registeredUsers, u]));
      axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
      setToken(t);
      setUser(u);
      return u;
    } catch (err) {
      if (err?.code === 'ERR_NETWORK' || !err.response) {
        const mockUser = {
          id: 'user_' + Date.now(),
          name: data.name || 'User',
          email: data.email,
          role: data.role || 'jobseeker',
          company: data.company || '',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        };
        const registeredUsers = JSON.parse(localStorage.getItem('app_registered_users') || '[]');
        localStorage.setItem('app_registered_users', JSON.stringify([...registeredUsers, mockUser]));
        const mockToken = 'mock_jwt_token_' + Date.now();
        localStorage.setItem('token', mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        axios.defaults.headers.common['Authorization'] = `Bearer ${mockToken}`;
        setToken(mockToken);
        setUser(mockUser);
        return mockUser;
      }
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  const updateUser = (updated) => {
    const merged = { ...user, ...updated };
    localStorage.setItem('user', JSON.stringify(merged));
    setUser(merged);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};
