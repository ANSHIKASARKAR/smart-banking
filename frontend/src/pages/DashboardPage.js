import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAccounts } from '../store/slices/accountSlice';
import { fetchTransactions } from '../store/slices/transactionSlice';
import StatCard from '../components/dashboard/StatCard';
import BalanceChart from '../components/dashboard/BalanceChart';
import RecentTransactions from '../components/dashboard/RecentTransactions';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const { list: accounts } = useSelector(s => s.accounts);
  const { list: transactions } = useSelector(s => s.transactions);

  useEffect(() => {
    dispatch(fetchAccounts());
    dispatch(fetchTransactions({ page: 0, size: 10 }));
  }, [dispatch]);

  const totalBalance = accounts.reduce((sum, a) => sum + (parseFloat(a.balance) || 0), 0);
  const totalIn  = transactions.filter(t => ['DEPOSIT','TRANSFER_IN'].includes(t.type)).reduce((s, t) => s + parseFloat(t.amount), 0);
  const totalOut = transactions.filter(t => ['WITHDRAWAL','TRANSFER_OUT'].includes(t.type)).reduce((s, t) => s + parseFloat(t.amount), 0);

  return (
    <div>
      <div style={{ marginBottom: 32 }} className="fadeUp">
        <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: -0.5 }}>
          Welcome back, {user?.firstName} 👋
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
          Here's your financial overview
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }} className="fadeUp1">
        <StatCard label="Total Balance"    value={totalBalance} isCurrency color="var(--accent)" />
        <StatCard label="Total Accounts"   value={accounts.length} color="#22c55e" />
        <StatCard label="Money In"         value={totalIn}  isCurrency color="#22c55e" />
        <StatCard label="Money Out"        value={totalOut} isCurrency color="#ef4444" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 16 }} className="fadeUp2">
        <BalanceChart />
        <RecentTransactions transactions={transactions} />
      </div>
    </div>
  );
}