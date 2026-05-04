import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../utils/helpers';

const MOCK = [
  { month: 'Nov', balance: 45000 },
  { month: 'Dec', balance: 52000 },
  { month: 'Jan', balance: 48000 },
  { month: 'Feb', balance: 61000 },
  { month: 'Mar', balance: 58000 },
  { month: 'Apr', balance: 72000 },
];

export default function BalanceChart({ data = MOCK }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: '20px 22px' }}>
      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 20 }}>Balance trend</p>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#3d7fff" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#3d7fff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="month" tick={{ fill: '#4a5068', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis hide />
          <Tooltip
            contentStyle={{ background: '#1c2030', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
            formatter={v => [formatCurrency(v), 'Balance']}
          />
          <Area type="monotone" dataKey="balance" stroke="#3d7fff" strokeWidth={2} fill="url(#balGrad)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}