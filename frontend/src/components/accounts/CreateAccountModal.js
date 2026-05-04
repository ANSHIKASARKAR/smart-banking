import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createAccount } from '../../store/slices/accountSlice';
import { notify } from '../../store/slices/notificationSlice';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const TYPES = ['SAVINGS', 'CHECKING', 'BUSINESS', 'FIXED_DEPOSIT'];

export default function CreateAccountModal({ onClose }) {
  const dispatch = useDispatch();
  const { actionLoading } = useSelector(s => s.accounts);
  const [type, setType] = useState('SAVINGS');

  const handleCreate = async () => {
    const res = await dispatch(createAccount({ accountType: type, currency: 'INR' }));
    if (!res.error) {
      dispatch(notify('Account created successfully!', 'success'));
      onClose();
    } else {
      dispatch(notify(res.payload, 'danger'));
    }
  };

  return (
    <Modal title="Open New Account" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Choose the type of account you want to open.</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)} style={{
              background: type === t ? 'var(--accent-dim)' : 'var(--bg-primary)',
              border: `1px solid ${type === t ? 'var(--accent)' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: 10, padding: '12px 10px', cursor: 'pointer',
              color: type === t ? 'var(--accent)' : 'var(--text-secondary)',
              fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
              transition: 'all var(--transition)',
            }}>
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>
        <Button loading={actionLoading} onClick={handleCreate} style={{ width: '100%' }}>
          Open {type.replace('_', ' ')} Account
        </Button>
      </div>
    </Modal>
  );
}