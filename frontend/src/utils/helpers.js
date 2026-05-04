export const formatCurrency = (amount, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency, minimumFractionDigits: 2 }).format(amount);

export const formatDate = (d) => d
  ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  : '';

export const formatDateTime = (d) => d
  ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  : '';

export const txColor = (type) =>
  ['DEPOSIT', 'TRANSFER_IN'].includes(type) ? 'var(--success)' : 'var(--danger)';

export const txSign = (type) =>
  ['DEPOSIT', 'TRANSFER_IN'].includes(type) ? '+' : '-';

export const maskAccount = (num) => num ? '•••• ' + num.slice(-4) : '';

export const genIdempotencyKey = () =>
  `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;