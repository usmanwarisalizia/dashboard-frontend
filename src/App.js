import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Doctors from './pages/Doctors';
import Nurses from './pages/Nurses';
import Patients from './pages/Patients';
import Appointments from './pages/Appointments';
import Departments from './pages/Departments';

const PrivateRoute = ({ children }) => {
  const { admin, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-base)' }}>
      <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: 'rgba(99,102,241,0.3)', borderTopColor: '#6366f1' }} />
    </div>
  );
  return admin ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

function AppRoutes() {
  const { admin } = useAuth();
  return (
    <Routes>
      <Route path="/login"        element={admin ? <Navigate to="/" /> : <Login />} />
      <Route path="/"             element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/doctors"      element={<PrivateRoute><Doctors /></PrivateRoute>} />
      <Route path="/nurses"       element={<PrivateRoute><Nurses /></PrivateRoute>} />
      <Route path="/patients"     element={<PrivateRoute><Patients /></PrivateRoute>} />
      <Route path="/appointments" element={<PrivateRoute><Appointments /></PrivateRoute>} />
      <Route path="/departments"  element={<PrivateRoute><Departments /></PrivateRoute>} />
      <Route path="*"             element={<Navigate to="/" />} />
    </Routes>
  );
}

function ThemedToaster() {
  const { dark } = useTheme();
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          borderRadius: '12px',
          fontSize: '13px',
          fontWeight: '600',
          background: dark ? '#0f1629' : '#ffffff',
          color: dark ? '#e2e8f0' : '#0f172a',
          border: dark ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(99,102,241,0.2)',
          boxShadow: dark ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(99,102,241,0.15)',
        },
      }}
    />
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <ThemedToaster />
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
