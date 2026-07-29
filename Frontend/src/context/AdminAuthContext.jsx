import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../api/mockApi';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('aif_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('aif_admin_token') || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (admin) {
      localStorage.setItem('aif_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('aif_admin');
    }
  }, [admin]);

  useEffect(() => {
    if (adminToken) {
      localStorage.setItem('aif_admin_token', adminToken);
    } else {
      localStorage.removeItem('aif_admin_token');
    }
  }, [adminToken]);

  const adminLogin = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.loginAdmin(username, password);
      setAdmin(res.admin);
      setAdminToken(res.token);
      return res;
    } catch (err) {
      setError(err.message || 'Admin login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = () => {
    setAdmin(null);
    setAdminToken(null);
  };

  return (
    <AdminAuthContext.Provider value={{ admin, adminToken, isAdminLoggedIn: !!admin, adminLogin, adminLogout, loading, error, setError }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  return context;
};
