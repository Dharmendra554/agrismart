import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '', email: '', password: '', farmName: '', location: '', landArea: '', primaryCrop: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        await register(form);
        toast.success('Account created successfully!');
      }
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        {/* Logo */}
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🌿</span>
          <span style={styles.logoText}>AgriSmart</span>
        </div>
        <p style={styles.subtitle}>Smart Agriculture Management System</p>

        {/* Tabs */}
        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(mode === 'login' ? styles.tabActive : {}) }} onClick={() => setMode('login')}>Login</button>
          <button style={{ ...styles.tab, ...(mode === 'register' ? styles.tabActive : {}) }} onClick={() => setMode('register')}>Register</button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div style={styles.field}>
              <label style={styles.label}>Full Name</label>
              <input style={styles.input} name="name" placeholder="Your name" value={form.name} onChange={handleChange} required />
            </div>
          )}
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input style={styles.input} name="email" type="email" placeholder="farmer@example.com" value={form.email} onChange={handleChange} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input style={styles.input} name="password" type="password" placeholder="Min 6 characters" value={form.password} onChange={handleChange} required minLength={6} />
          </div>

          {mode === 'register' && (
            <>
              <div style={styles.grid2}>
                <div style={styles.field}>
                  <label style={styles.label}>Farm Name</label>
                  <input style={styles.input} name="farmName" placeholder="e.g. Sri Farms" value={form.farmName} onChange={handleChange} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Location</label>
                  <input style={styles.input} name="location" placeholder="e.g. Mangalagiri, AP" value={form.location} onChange={handleChange} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Land Area</label>
                  <input style={styles.input} name="landArea" placeholder="e.g. 4.5 Acres" value={form.landArea} onChange={handleChange} />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Primary Crop</label>
                  <input style={styles.input} name="primaryCrop" placeholder="e.g. Paddy" value={form.primaryCrop} onChange={handleChange} />
                </div>
              </div>
            </>
          )}

          <button style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }} type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? '🔐 Login' : '🌱 Create Account'}
          </button>
        </form>

        {mode === 'login' && (
          <p style={styles.hint}>
            Demo: <strong>test@agrismart.com</strong> / <strong>password123</strong>
          </p>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: '#0d1f0f', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', fontFamily: "'DM Sans', sans-serif" },
  card: { background: '#152b18', border: '1px solid #2a5430', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 480 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 },
  logoIcon: { fontSize: 32 },
  logoText: { fontSize: 28, fontWeight: 600, color: '#d4edd0', fontFamily: 'Georgia, serif' },
  subtitle: { fontSize: 14, color: '#6a9460', marginBottom: '1.5rem' },
  tabs: { display: 'flex', gap: 4, marginBottom: '1.5rem', background: '#0d1f0f', borderRadius: 8, padding: 4 },
  tab: { flex: 1, padding: '8px 0', border: 'none', background: 'transparent', color: '#6a9460', borderRadius: 6, cursor: 'pointer', fontSize: 14, fontWeight: 500, fontFamily: 'inherit' },
  tabActive: { background: '#2a5430', color: '#d4edd0' },
  field: { display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 },
  label: { fontSize: 13, color: '#a8c9a0', fontWeight: 500 },
  input: { background: '#0d1f0f', border: '1px solid #2a5430', borderRadius: 8, padding: '9px 12px', color: '#e8f5e0', fontSize: 14, fontFamily: 'inherit', outline: 'none' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  btn: { width: '100%', padding: '11px', background: '#3a7040', border: 'none', borderRadius: 8, color: '#fff', fontSize: 15, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', marginTop: 8 },
  hint: { marginTop: 14, fontSize: 12, color: '#6a9460', textAlign: 'center' },
};
