import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../api/mockApi';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('aif_admin');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (admin) {
      localStorage.setItem('aif_admin', JSON.stringify(admin));
    } else {
      localStorage.removeItem('aif_admin');
    }
  }, [admin]);

  const adminLogin = async (username, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.loginAdmin(username, password);
      setAdmin(res.admin);
      return res;
    } catch (err) {
      setError(err.message || 'Admin login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const adminLogout = async () => {
    try {
      await apiService.logoutUser();
    } catch (e) {
    } finally {
      setAdmin(null);
      localStorage.removeItem('aif_admin');
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        isAdminLoggedIn: !!admin,
        adminLogin,
        adminLogout,
        loading,
        error,
        setError
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  return context;
};

