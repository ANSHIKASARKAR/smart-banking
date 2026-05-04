import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { formatCurrency, maskAccount, genIdempotencyKey } from '../../utils/helpers';
import { deposit, withdraw } from '../../store/slices/accountSlice';
import { notify } from '../../store/slices/notificationSlice';
import Badge from '../ui/Badge';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';

const TYPE_COLOR = { SAVINGS: '#3d7fff', CHECKING: '#22c55e', BUSINESS: '#f59e0b', FIXED_DEPOSIT: '#a855f7' };

export default function AccountCard({ account }) {
  const dispatch = useDispatch();
  const { actionLoading } = useSelector(s => s.accounts);
  const [modal, setModal] = useState(null); // 'deposit' | 'withdraw'
  const [amount, setAmount] = useState('');
  const [desc, setDesc] = useState('');

  const handleAction = async () => {
    if (!amount || isNaN(amount) || +amount <= 0) return;
    const action = modal === 'deposit' ? deposit : withdraw;
    const res = await dispatch(action({
      id: account.id,
      amount: parseFloat(amount),
      description: desc,
      idempotencyKey: genIdempotencyKey(),
    }));
    if (!res.error) {
      dispatch(notify(`${modal === 'deposit' ? 'Deposited' : 'Withdrawn'} ₹${amount} successfully`, 'success'));
      setModal(null); setAmount(''); setDesc('');
    } else {
      dispatch(notify(res.payload, 'danger'));
    }
  };

  return (
    <>
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 16, padding: '22px 24px',
        borderTop: `2px solid ${TYPE_COLOR[account.accountType] || '#3d7fff'}`,
        transition: 'transform var(--transition), box-shadow var(--transition)',
      }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <Badge label={account.accountType} />
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8, fontFamily: 'var(--font-mono)' }}>
              {maskAccount(account.accountNumber)}
            </p>
          </div>
          <Badge label={account.status} />
        </div>

        <p style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: 0.8, textTransform: 'uppercase' }}>Available balance</p>
        <p style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-mono)', letterSpacing: -1, margin: '4px 0 20px' }}>
          {formatCurrency(account.balance, account.currency)}
        </p>

        {account.status === 'ACTIVE' && (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button variant="outline" style={{ flex: 1, fontSize: 12 }} onClick={() => setModal('deposit')}>+ Deposit</Button>
            <Button variant="outline" style={{ flex: 1, fontSize: 12 }} onClick={() => setModal('withdraw')}>- Withdraw</Button>
          </div>
        )}
      </div>

      {modal && (
        <Modal title={modal === 'deposit' ? 'Deposit Funds' : 'Withdraw Funds'} onClose={() => setModal(null)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Input label="Amount (₹)" type="number" min="1" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
            <Input label="Description (optional)" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Enter note..." />
            <Button loading={actionLoading} onClick={handleAction} style={{ width: '100%' }}>
              Confirm {modal === 'deposit' ? 'Deposit' : 'Withdrawal'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}