import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, clearError } from '../store/slices/authSlice';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(s => s.auth);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', phone: '' });

  useEffect(() => { return () => dispatch(clearError()); }, [dispatch]);

  const handleSubmit = async e => {
    e.preventDefault();
    const res = await dispatch(register(form));
    if (!res.error) navigate('/dashboard');
  };

  const f = (k) => e => setForm(v => ({ ...v, [k]: e.target.value }));

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }} className="fadeUp">
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: 36, color: 'var(--accent)', marginBottom: 12 }}>⬡</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: -1 }}>Create Account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 6 }}>Join NexaBank today</p>
        </div>

        {error && (
          <div style={{ background: 'var(--danger-dim)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 16px', fontSize: 13, color: 'var(--danger)', marginBottom: 20 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="First Name" value={form.firstName} onChange={f('firstName')} placeholder="John" required />
            <Input label="Last Name" value={form.lastName} onChange={f('lastName')} placeholder="Doe" required />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={f('email')} placeholder="you@example.com" required />
          <Input label="Password" type="password" value={form.password} onChange={f('password')} placeholder="Min. 8 characters" required />
          <Input label="Phone (optional)" type="tel" value={form.phone} onChange={f('phone')} placeholder="+91 00000 00000" />
          <Button loading={loading} type="submit" style={{ width: '100%', marginTop: 8, padding: '13px' }}>
            Create Account
          </Button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}