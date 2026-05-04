import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccounts } from '../store/slices/accountSlice';
import { transfer, clearTransferSuccess } from '../store/slices/transactionSlice';
import { notify } from '../store/slices/notificationSlice';
import { formatCurrency, genIdempotencyKey } from '../utils/helpers';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function TransferPage() {
  const dispatch = useDispatch();
  const { list: accounts } = useSelector(s => s.accounts);
  const { transferLoading, transferSuccess, error } = useSelector(s => s.transactions);

  const [form, setForm] = useState({
    sourceAccountId: '',
    destinationAccountId: '',
    amount: '',
    description: '',
  });

  useEffect(() => { dispatch(fetchAccounts()); }, [dispatch]);

  useEffect(() => {
    if (transferSuccess) {
      dispatch(notify('Transfer completed successfully!', 'success'));
      setForm({ sourceAccountId: '', destinationAccountId: '', amount: '', description: '' });
      dispatch(clearTransferSuccess());
    }
  }, [transferSuccess, dispatch]);

  const f = k => e => setForm(v => ({ ...v, [k]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.sourceAccountId === form.destinationAccountId) {
      dispatch(notify('Source and destination cannot be the same account', 'danger'));
      return;
    }
    const res = await dispatch(transfer({
      ...form,
      sourceAccountId: parseInt(form.sourceAccountId),
      destinationAccountId: parseInt(form.destinationAccountId),
      amount: parseFloat(form.amount),
      idempotencyKey: genIdempotencyKey(),
    }));
    if (res.error) dispatch(notify(res.payload, 'danger'));
  };

  const sourceAcc = accounts.find(a => a.id === parseInt(form.sourceAccountId));

  return (
    <div style={{ maxWidth: 500 }}>
      <div style={{ marginBottom: 32 }} className="fadeUp">
        <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Transfer Money</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>
          Move funds between accounts securely
        </p>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 28 }} className="fadeUp1">
        {error && (
          <div style={{ background: 'var(--danger-dim)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 16px', fontSize: 13, color: 'var(--danger)', marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: 6 }}>From Account</label>
            <select value={form.sourceAccountId} onChange={f('sourceAccountId')} required style={{
              width: '100%', background: '#0a0b0f', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)',
              fontSize: 14, fontFamily: 'inherit', outline: 'none',
            }}>
              <option value="">Select source account</option>
              {accounts.filter(a => a.status === 'ACTIVE').map(a => (
                <option key={a.id} value={a.id}>
                  {a.accountType} — {formatCurrency(a.balance)} (••{a.accountNumber?.slice(-4)})
                </option>
              ))}
            </select>
          </div>

          {sourceAcc && (
            <div style={{ background: 'var(--accent-dim)', borderRadius: 10, padding: '10px 14px', fontSize: 12, color: 'var(--accent)' }}>
              Available: <strong>{formatCurrency(sourceAcc.balance)}</strong>
            </div>
          )}

          <div>
            <label style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: 6 }}>To Account</label>
            <select value={form.destinationAccountId} onChange={f('destinationAccountId')} required style={{
              width: '100%', background: '#0a0b0f', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 10, padding: '10px 14px', color: 'var(--text-primary)',
              fontSize: 14, fontFamily: 'inherit', outline: 'none',
            }}>
              <option value="">Select destination account</option>
              {accounts.filter(a => a.status === 'ACTIVE' && a.id !== parseInt(form.sourceAccountId)).map(a => (
                <option key={a.id} value={a.id}>
                  {a.accountType} — {formatCurrency(a.balance)} (••{a.accountNumber?.slice(-4)})
                </option>
              ))}
            </select>
          </div>

          <Input label="Amount (₹)" type="number" min="0.01" step="0.01"
            value={form.amount} onChange={f('amount')} placeholder="0.00" required />

          <Input label="Description (optional)"
            value={form.description} onChange={f('description')} placeholder="Payment note..." />

          <div style={{ background: 'var(--bg-primary)', borderRadius: 10, padding: '14px 16px', fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.8 }}>
            🔒 Idempotent API — safe to retry<br />
            🛡️ Fraud detection — rapid transfer monitoring<br />
            ⚡ Atomic DB transaction — ACID guaranteed
          </div>

          <Button loading={transferLoading} type="submit" style={{ width: '100%', padding: '13px', fontSize: 15 }}>
            Send Transfer
          </Button>
        </form>
      </div>
    </div>
  );
}