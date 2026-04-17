import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Crops from './pages/Crops';
import Activities from './pages/Activities';
import Resources from './pages/Resources';
import Irrigation from './pages/Irrigation';
import Weather from './pages/Weather';
import Profile from './pages/Profile';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0d1f0f', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Georgia, serif', color: '#6a9460' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>🌿</div>
          <div>Loading AgriSmart...</div>
        </div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0d1f0f', fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <main style={{ flex: 1, overflowY: 'auto', padding: '2rem', maxWidth: 1200, width: '100%' }}>
          <Routes>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/weather"    element={<Weather />} />
            <Route path="/crops"      element={<Crops />} />
            <Route path="/activities" element={<Activities />} />
            <Route path="/resources"  element={<Resources />} />
            <Route path="/irrigation" element={<Irrigation />} />
            <Route path="/profile"    element={<Profile />} />
            <Route path="*"           element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: { background: '#1e3d21', color: '#d4edd0', border: '1px solid #3a7040', fontFamily: "'DM Sans', sans-serif", fontSize: 13 },
            success: { iconTheme: { primary: '#52964f', secondary: '#fff' } },
            error: { style: { background: '#2d0f0a', border: '1px solid #6a1a1a', color: '#f5a08a' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/*" element={<ProtectedRoute><AppLayout /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
