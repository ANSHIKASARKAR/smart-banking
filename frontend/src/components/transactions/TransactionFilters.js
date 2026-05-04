import React from 'react';

export default function TransactionFilters({ filters, onChange }) {
  const s = { background: '#0a0b0f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px', color: 'var(--text-primary)', fontSize: 13, fontFamily: 'inherit', outline: 'none' };
  return (
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      <select style={s} value={filters.type || ''} onChange={e => onChange({ ...filters, type: e.target.value })}>
        <option value="">All Types</option>
        <option value="DEPOSIT">Deposit</option>
        <option value="WITHDRAWAL">Withdrawal</option>
        <option value="TRANSFER_IN">Transfer In</option>
        <option value="TRANSFER_OUT">Transfer Out</option>
      </select>
      <select style={s} value={filters.status || ''} onChange={e => onChange({ ...filters, status: e.target.value })}>
        <option value="">All Statuses</option>
        <option value="COMPLETED">Completed</option>
        <option value="PENDING">Pending</option>
        <option value="FAILED">Failed</option>
        <option value="FLAGGED">Flagged</option>
      </select>
      <input type="date" style={s} value={filters.from || ''} onChange={e => onChange({ ...filters, from: e.target.value })} />
      <input type="date" style={s} value={filters.to || ''} onChange={e => onChange({ ...filters, to: e.target.value })} />
    </div>
  );
}