import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import NotificationToast from '../ui/NotificationToast';
import s from './Layout.module.css';

const NAV = [
  { to: '/dashboard',    label: 'Dashboard',     icon: '⊞' },
  { to: '/accounts',     label: 'Accounts',      icon: '▣' },
  { to: '/transactions', label: 'Transactions',  icon: '≡' },
  { to: '/transfer',     label: 'Transfer',      icon: '⇄' },
  { to: '/profile',      label: 'Profile',       icon: '◎' },
];

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(st => st.auth);
  const [mini, setMini] = useState(false);

  return (
    <div className={`${s.shell} ${mini ? s.mini : ''}`}>
      <aside className={s.sidebar}>
        <div className={s.brand}>
          <span className={s.brandIcon}>⬡</span>
          {!mini && <span className={s.brandName}>NexaBank</span>}
        </div>

        <nav className={s.nav}>
          {NAV.map(({ to, label, icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) => `${s.link} ${isActive ? s.active : ''}`}>
              <span className={s.icon}>{icon}</span>
              {!mini && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className={s.bottom}>
          {!mini && user && (
            <div className={s.user}>
              <div className={s.avatar}>{user.firstName?.[0]}{user.lastName?.[0]}</div>
              <div>
                <div className={s.uname}>{user.firstName} {user.lastName}</div>
                <div className={s.uemail}>{user.email}</div>
              </div>
            </div>
          )}
          <button className={s.iconBtn} onClick={() => setMini(m => !m)} title="Toggle">
            {mini ? '→' : '←'}
          </button>
          <button className={s.iconBtn} onClick={() => { dispatch(logout()); navigate('/login'); }} title="Logout">
            ⏻
          </button>
        </div>
      </aside>

      <main className={s.main}>
        <Outlet />
      </main>

      <NotificationToast />
    </div>
  );
}