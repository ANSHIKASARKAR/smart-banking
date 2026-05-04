import React from 'react';
import { formatCurrency, formatDateTime, txColor, txSign } from '../../utils/helpers';
import Badge from '../ui/Badge';

export default function RecentTransactions({ transactions = [] }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 22px' }}>
      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 16 }}>Recent transactions</p>
      {transactions.length === 0
        ? <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>No transactions yet</p>
        : transactions.slice(0, 6).map(tx => (
          <div key={tx.id} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 0', borderBottom: '1px solid var(--border)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: ['DEPOSIT','TRANSFER_IN'].includes(tx.type) ? 'var(--success-dim)' : 'var(--danger-dim)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: txColor(tx.type), fontSize: 16,
              }}>
                {['DEPOSIT','TRANSFER_IN'].includes(tx.type) ? '↓' : '↑'}
              </div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{tx.description || tx.type}</p>
                <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatDateTime(tx.createdAt)}</p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: txColor(tx.type), fontFamily: 'var(--font-mono)' }}>
                {txSign(tx.type)}{formatCurrency(tx.amount)}
              </p>
              <Badge label={tx.status} />
            </div>
          </div>
        ))
      }
    </div>
  );
}