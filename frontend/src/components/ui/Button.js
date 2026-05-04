import React from 'react';
import Spinner from './Spinner';

export default function Button({ children, loading, variant = 'primary', ...props }) {
  const styles = {
    primary: { background: 'var(--accent)', color: '#fff', border: 'none' },
    outline: { background: 'transparent', color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.15)' },
    danger:  { background: 'var(--danger)', color: '#fff', border: 'none' },
  };
  return (
    <button {...props} disabled={loading || props.disabled} style={{
      ...styles[variant],
      padding: '10px 20px', borderRadius: 10, cursor: 'pointer',
      fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      transition: 'all var(--transition)', opacity: (loading || props.disabled) ? 0.6 : 1,
      ...props.style,
    }}>
      {loading ? <Spinner size={16} /> : children}
    </button>
  );
}