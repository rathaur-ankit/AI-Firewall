import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiService } from '../api/mockApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('aif_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Restore session from backend on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const data = await apiService.getCurrentUser();
        if (data.user) {
          const userObj = {
            id: data.user.id,
            name: data.user.firstName,
            email: data.user.emailId,
            role: data.user.role
          };
          setUser(userObj);
          localStorage.setItem('aif_user', JSON.stringify(userObj));
        }
      } catch (err) {
        setUser(null);
        localStorage.removeItem('aif_user');
        localStorage.removeItem('aif_token');
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiService.loginUser(email, password);
      const userObj = {
        id: res.user.id,
        name: res.user.firstName,
        email: res.user.emailId,
        role: res.user.role
      };
      setUser(userObj);
      localStorage.setItem('aif_user', JSON.stringify(userObj));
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
      const userObj = {
        id: res.user.id,
        name: res.user.firstName,
        email: res.user.emailId,
        role: res.user.role
      };
      setUser(userObj);
      localStorage.setItem('aif_user', JSON.stringify(userObj));
      return res;
    } catch (err) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await apiService.logoutUser();
    } catch (e) {
    } finally {
      setUser(null);
      localStorage.removeItem('aif_user');
      localStorage.removeItem('aif_token');
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        loading,
        error,
        setError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

