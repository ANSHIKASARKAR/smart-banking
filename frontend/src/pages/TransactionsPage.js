import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTransactions } from '../store/slices/transactionSlice';
import TransactionRow from '../components/transactions/TransactionRow';
import TransactionFilters from '../components/transactions/TransactionFilters';
import Button from '../components/ui/Button';

export default function TransactionsPage() {
  const dispatch = useDispatch();
  const { list, loading, totalPages, currentPage } = useSelector(s => s.transactions);
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(0);

  useEffect(() => {
    dispatch(fetchTransactions({ page, size: 20, ...filters }));
  }, [dispatch, page, filters]);

  const thStyle = {
    padding: '10px 16px', textAlign: 'left', fontSize: 11,
    color: 'var(--text-muted)', fontWeight: 700, letterSpacing: 0.8,
    textTransform: 'uppercase', borderBottom: '1px solid var(--border)',
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }} className="fadeUp">
        <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Transactions</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Full transaction history</p>
      </div>

      <div style={{ marginBottom: 16 }} className="fadeUp1">
        <TransactionFilters filters={filters} onChange={f => { setFilters(f); setPage(0); }} />
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }} className="fadeUp2">
        {loading
          ? <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
          : list.length === 0
            ? <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: 32, marginBottom: 12 }}>📋</p>
                <p>No transactions found</p>
              </div>
            : <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Reference</th>
                      <th style={thStyle}>Type</th>
                      <th style={thStyle}>Description</th>
                      <th style={thStyle}>Amount</th>
                      <th style={thStyle}>Status</th>
                      <th style={thStyle}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map(tx => <TransactionRow key={tx.id} tx={tx} />)}
                  </tbody>
                </table>
              </div>
        }
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 20 }}>
          <Button variant="outline" disabled={currentPage === 0} onClick={() => setPage(p => p - 1)}>← Prev</Button>
          <span style={{ display: 'flex', alignItems: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
            Page {currentPage + 1} of {totalPages}
          </span>
          <Button variant="outline" disabled={currentPage >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</Button>
        </div>
      )}
    </div>
  );
}