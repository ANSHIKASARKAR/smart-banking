import React from 'react';

const COLORS = {
  SAVINGS:       { bg: 'rgba(61,127,255,0.15)',  text: '#3d7fff' },
  CHECKING:      { bg: 'rgba(34,197,94,0.15)',   text: '#22c55e' },
  BUSINESS:      { bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  FIXED_DEPOSIT: { bg: 'rgba(168,85,247,0.15)',  text: '#a855f7' },
  ACTIVE:        { bg: 'rgba(34,197,94,0.15)',   text: '#22c55e' },
  INACTIVE:      { bg: 'rgba(139,145,168,0.15)', text: '#8b91a8' },
  FROZEN:        { bg: 'rgba(61,127,255,0.15)',  text: '#3d7fff' },
  COMPLETED:     { bg: 'rgba(34,197,94,0.15)',   text: '#22c55e' },
  PENDING:       { bg: 'rgba(245,158,11,0.15)',  text: '#f59e0b' },
  FAILED:        { bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
  FLAGGED:       { bg: 'rgba(239,68,68,0.15)',   text: '#ef4444' },
};

export default function Badge({ label }) {
  const c = COLORS[label] || { bg: 'rgba(139,145,168,0.15)', text: '#8b91a8' };
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 11, fontWeight: 600, letterSpacing: 0.4,
      padding: '3px 8px', borderRadius: 99, whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
}