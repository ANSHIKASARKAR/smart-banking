import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccounts } from '../store/slices/accountSlice';
import AccountCard from '../components/accounts/AccountCard';
import CreateAccountModal from '../components/accounts/CreateAccountModal';
import Button from '../components/ui/Button';

export default function AccountsPage() {
  const dispatch = useDispatch();
  const { list, loading } = useSelector(s => s.accounts);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => { dispatch(fetchAccounts()); }, [dispatch]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }} className="fadeUp">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Accounts</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>{list.length} account{list.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>+ Open Account</Button>
      </div>

      {loading
        ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {[1,2].map(i => <div key={i} className="skeleton" style={{ height: 200 }} />)}
          </div>
        : list.length === 0
          ? <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: 32, marginBottom: 12 }}>🏦</p>
              <p style={{ fontSize: 15, fontWeight: 600 }}>No accounts yet</p>
              <p style={{ fontSize: 13, marginTop: 6 }}>Open your first account to get started</p>
            </div>
          : <div className="fadeUp1" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {list.map(a => <AccountCard key={a.id} account={a} />)}
            </div>
      }

      {showCreate && <CreateAccountModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}