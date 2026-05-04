import React from 'react';

export default function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</label>}
      <input {...props} style={{
        background: '#0a0b0f', border: `1px solid ${error ? 'var(--danger)' : 'rgba(255,255,255,0.1)'}`,
        borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)',
        fontSize: 14, outline: 'none', transition: 'border var(--transition)',
        ...props.style,
      }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--danger)' : 'rgba(255,255,255,0.1)'}
      />
      {error && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{error}</span>}
    </div>
  );
}