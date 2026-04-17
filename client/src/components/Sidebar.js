import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NAV = [
  { label: 'Overview', items: [
    { to: '/',           icon: '🏠', label: 'Dashboard' },
    { to: '/weather',    icon: '🌤', label: 'Weather' },
  ]},
  { label: 'Farm', items: [
    { to: '/crops',      icon: '🌾', label: 'Crops' },
    { to: '/activities', icon: '📋', label: 'Activities' },
    { to: '/resources',  icon: '💧', label: 'Resources' },
    { to: '/irrigation', icon: '🚿', label: 'Irrigation' },
  ]},
  { label: 'Account', items: [
    { to: '/profile',    icon: '👤', label: 'Profile' },
  ]},
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const sidebarStyle = {
    width: 220, background: '#0a1a0c', borderRight: '1px solid #2a5430',
    padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column',
    gap: 4, flexShrink: 0, height: '100vh', overflowY: 'auto',
    position: 'sticky', top: 0, fontFamily: "'DM Sans', sans-serif",
  };

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 49 }} />}

      <aside style={{
        ...sidebarStyle,
        ...(mobileOpen ? { position: 'fixed', left: 0, top: 0, zIndex: 50 } : {}),
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.5rem', padding: '0 8px' }}>
          <div style={{ width: 34, height: 34, background: '#3a7040', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🌿</div>
          <span style={{ fontFamily: 'Georgia, serif', fontSize: 22, fontWeight: 600, color: '#d4edd0' }}>AgriSmart</span>
        </div>

        {/* Nav groups */}
        {NAV.map((group) => (
          <div key={group.label}>
            <div style={{ fontSize: 11, color: '#6a9460', padding: '12px 12px 4px', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 500 }}>
              {group.label}
            </div>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onClose}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                  fontSize: 14, fontWeight: isActive ? 500 : 400,
                  color: isActive ? '#a8d9a3' : '#a8c9a0',
                  background: isActive ? '#1e3d21' : 'transparent',
                  textDecoration: 'none', transition: 'all 0.15s',
                })}
              >
                <span style={{ fontSize: 16, width: 20, textAlign: 'center' }}>{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}

        {/* User info + logout */}
        <div style={{ marginTop: 'auto', borderTop: '1px solid #2a5430', paddingTop: 14 }}>
          <div style={{ padding: '0 4px', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: '#d4edd0' }}>{user?.name}</div>
            <div style={{ fontSize: 12, color: '#6a9460', marginTop: 2 }}>{user?.location || 'Farmer'}</div>
          </div>
          <button
            onClick={handleLogout}
            style={{ width: '100%', padding: '9px 12px', background: 'transparent', border: '1px solid #2a5430', borderRadius: 8, color: '#f5a08a', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8 }}
          >
            🚪 Logout
          </button>
        </div>
      </aside>
    </>
  );
}
