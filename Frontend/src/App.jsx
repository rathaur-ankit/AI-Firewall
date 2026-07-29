import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { ChatProvider } from './context/ChatContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ProtectedAdminRoute } from './components/ProtectedAdminRoute';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Chat } from './pages/Chat';
import { AdminLogin } from './pages/AdminLogin';
import { AdminLogs } from './pages/AdminLogs';

export default function App() {
  return (
    <AuthProvider>
      <AdminAuthProvider>
        <ChatProvider>
          <BrowserRouter>
            <Routes>
              {/* User Authentication Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Main ChatGPT / Claude Style Chat Route (Protected for User) */}
              <Route
                path="/chat"
                element={
                  <ProtectedRoute>
                    <Chat />
                  </ProtectedRoute>
                }
              />

              {/* Root redirect to /chat */}
              <Route path="/" element={<Navigate to="/chat" replace />} />

              {/* Admin Dedicated Authentication & Dashboard */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin/logs"
                element={
                  <ProtectedAdminRoute>
                    <AdminLogs />
                  </ProtectedAdminRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/chat" replace />} />
            </Routes>
          </BrowserRouter>
        </ChatProvider>
      </AdminAuthProvider>
    </AuthProvider>
  );
}
