import React from 'react';
import { formatCurrency } from '../../utils/helpers';

export default function StatCard({ label, value, isCurrency, change, color = 'var(--accent)' }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 14, padding: '20px 22px',
      borderTop: `2px solid ${color}`,
    }}>
      <p style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 8 }}>
        {label}
      </p>
      <p style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-mono)', letterSpacing: -1 }}>
        {isCurrency ? formatCurrency(value) : value}
      </p>
      {change !== undefined && (
        <p style={{ fontSize: 12, marginTop: 6, color: change >= 0 ? 'var(--success)' : 'var(--danger)' }}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}% from last month
        </p>
      )}
    </div>
  );
}