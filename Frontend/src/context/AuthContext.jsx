import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../api/mockApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('aif_user');
    return saved ? JSON.parse(saved) : { id: 'usr_demo', name: 'Demo User', email: 'user@aifirewall.io' };
  });
  const [token, setToken] = useState(() => localStorage.getItem('aif_user_token') || 'demo_token_123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      localStorage.setItem('aif_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('aif_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('aif_user_token', token);
    } else {
      localStorage.removeItem('aif_user_token');
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.loginUser(email, password);
      setUser(res.user);
      setToken(res.token);
      return res;
    } catch (err) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.registerUser(name, email, password);
      setUser(res.user);
      setToken('token_' + Date.now());
      return res;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, login, register, logout, loading, error, setError }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
