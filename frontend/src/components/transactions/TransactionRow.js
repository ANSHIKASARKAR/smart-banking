import React from 'react';
import { formatCurrency, formatDateTime, txColor, txSign } from '../../utils/helpers';
import Badge from '../ui/Badge';

export default function TransactionRow({ tx }) {
  return (
    <tr style={{ borderBottom: '1px solid var(--border)', transition: 'background var(--transition)' }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
      <td style={{ padding: '12px 16px', fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
        {tx.referenceNumber}
      </td>
      <td style={{ padding: '12px 16px', fontSize: 13 }}>
        <Badge label={tx.type} />
      </td>
      <td style={{ padding: '12px 16px', fontSize: 13, color: 'var(--text-secondary)' }}>
        {tx.description || '—'}
      </td>
      <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-mono)', color: txColor(tx.type) }}>
        {txSign(tx.type)}{formatCurrency(tx.amount)}
      </td>
      <td style={{ padding: '12px 16px' }}>
        <Badge label={tx.status} />
      </td>
      <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>
        {formatDateTime(tx.createdAt)}
      </td>
    </tr>
  );
}