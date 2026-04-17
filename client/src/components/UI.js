import React from 'react';

// ─── Badge ─────────────────────────────────────────────────
export const Badge = ({ children, color = 'green' }) => {
  const colors = {
    green: { bg: '#1e3d21', text: '#74b86e', border: '#2a5430' },
    amber: { bg: '#2d1f00', text: '#f5d07a', border: '#4a3300' },
    coral: { bg: '#2d0f0a', text: '#f5a08a', border: '#4a1a12' },
    sky:   { bg: '#0d1e2a', text: '#8ecce0', border: '#1a3a4a' },
    gray:  { bg: '#1a1a1a', text: '#a0a0a0', border: '#333' },
  };
  const c = colors[color] || colors.green;
  return (
    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
      {children}
    </span>
  );
};

// ─── Card ──────────────────────────────────────────────────
export const Card = ({ children, style = {} }) => (
  <div style={{ background: '#152b18', border: '1px solid #2a5430', borderRadius: 12, padding: '1.25rem', ...style }}>
    {children}
  </div>
);

// ─── StatCard ──────────────────────────────────────────────
export const StatCard = ({ label, value, sub, color = '#e8f5e0' }) => (
  <Card>
    <div style={{ fontSize: 13, color: '#6a9460', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 }}>{label}</div>
    <div style={{ fontSize: 28, fontFamily: 'Georgia, serif', fontWeight: 500, color }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: '#a8c9a0', marginTop: 2 }}>{sub}</div>}
  </Card>
);

// ─── Button ────────────────────────────────────────────────
export const Button = ({ children, onClick, variant = 'primary', size = 'md', disabled = false, style = {} }) => {
  const variants = {
    primary: { background: '#3a7040', color: '#fff', border: 'none' },
    outline: { background: 'transparent', color: '#a8c9a0', border: '1px solid #3a7040' },
    danger:  { background: '#3d1010', color: '#f5a08a', border: '1px solid #6a1a1a' },
  };
  const sizes = {
    sm: { padding: '5px 10px', fontSize: 12 },
    md: { padding: '8px 16px', fontSize: 13 },
    lg: { padding: '11px 22px', fontSize: 15 },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...variants[variant], ...sizes[size], borderRadius: 8, cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'inherit', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 6, opacity: disabled ? 0.6 : 1, transition: 'all 0.15s', ...style }}
    >
      {children}
    </button>
  );
};

// ─── Modal ─────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#1e3d21', border: '1px solid #3a7040', borderRadius: 14, padding: '1.5rem', width: '100%', maxWidth: 500, maxHeight: '85vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: 18, color: '#d4edd0', fontFamily: 'Georgia, serif', fontWeight: 500, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#6a9460', fontSize: 20, cursor: 'pointer', lineHeight: 1 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── FormField ─────────────────────────────────────────────
export const FormField = ({ label, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
    <label style={{ fontSize: 13, color: '#a8c9a0', fontWeight: 500 }}>{label}</label>
    {children}
  </div>
);

// ─── Input / Select ────────────────────────────────────────
const inputStyle = { background: '#0d1f0f', border: '1px solid #2a5430', borderRadius: 8, padding: '9px 12px', color: '#e8f5e0', fontSize: 14, fontFamily: 'inherit', outline: 'none', width: '100%', boxSizing: 'border-box' };
export const Input = ({ ...props }) => <input style={inputStyle} {...props} />;
export const Select = ({ children, ...props }) => (
  <select style={{ ...inputStyle, cursor: 'pointer' }} {...props}>{children}</select>
);
export const Textarea = ({ ...props }) => (
  <textarea style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} {...props} />
);

// ─── Loader ────────────────────────────────────────────────
export const Loader = ({ text = 'Loading...' }) => (
  <div style={{ textAlign: 'center', padding: '3rem', color: '#6a9460', fontSize: 14 }}>
    <div style={{ fontSize: 24, marginBottom: 8 }}>🌱</div>
    {text}
  </div>
);

// ─── Empty State ───────────────────────────────────────────
export const Empty = ({ icon = '📋', message = 'No data yet', action }) => (
  <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#6a9460' }}>
    <div style={{ fontSize: 40, marginBottom: 10 }}>{icon}</div>
    <div style={{ fontSize: 14, marginBottom: action ? 16 : 0 }}>{message}</div>
    {action}
  </div>
);

// ─── Progress Bar ──────────────────────────────────────────
export const ProgressBar = ({ pct, color = '#52964f' }) => (
  <div style={{ height: 6, background: '#1a2f1c', borderRadius: 3, overflow: 'hidden', marginTop: 8 }}>
    <div style={{ height: '100%', width: `${Math.min(100, pct)}%`, background: color, borderRadius: 3, transition: 'width 0.4s ease' }} />
  </div>
);

// ─── Table ─────────────────────────────────────────────────
export const Table = ({ headers, children, emptyMessage = 'No records found' }) => (
  <div style={{ overflowX: 'auto' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
      <thead>
        <tr>
          {headers.map((h) => (
            <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 12, fontWeight: 500, color: '#6a9460', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid #2a5430' }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

export const Tr = ({ children }) => (
  <tr style={{ borderBottom: '1px solid #1a2f1c', transition: 'background 0.1s' }}
    onMouseEnter={(e) => (e.currentTarget.style.background = '#1a2f1c')}
    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
  >
    {children}
  </tr>
);

export const Td = ({ children, bold, style = {} }) => (
  <td style={{ padding: '11px 14px', color: bold ? '#e8f5e0' : '#a8c9a0', fontWeight: bold ? 500 : 400, verticalAlign: 'middle', ...style }}>
    {children}
  </td>
);
