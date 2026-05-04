import React from 'react';
import { useSelector } from 'react-redux';
import { formatDate } from '../utils/helpers';

export default function ProfilePage() {
  const { user } = useSelector(s => s.auth);
  if (!user) return null;

  const Row = ({ label, value }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text-primary)' }}>{value || '—'}</span>
    </div>
  );

  return (
    <div style={{ maxWidth: 480 }}>
      <div style={{ marginBottom: 28 }} className="fadeUp">
        <h1 style={{ fontSize: 22, fontWeight: 800, letterSpacing: -0.5 }}>Profile</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Your account details</p>
      </div>

      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, padding: 28 }} className="fadeUp1">
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginBottom: 28 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16,
            background: 'var(--accent-dim)', color: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, fontWeight: 800,
          }}>
            {user.firstName?.[0]}{user.lastName?.[0]}
          </div>
          <div>
            <p style={{ fontSize: 18, fontWeight: 700 }}>{user.firstName} {user.lastName}</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{user.role}</p>
          </div>
        </div>

        <Row label="Email"     value={user.email} />
        <Row label="Phone"     value={user.phone} />
        <Row label="User ID"   value={`#${user.id}`} />
        <Row label="Role"      value={user.role} />
        <Row label="Member since" value={formatDate(user.createdAt)} />
      </div>
    </div>
  );
}