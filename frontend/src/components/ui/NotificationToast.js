import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { remove } from '../../store/slices/notificationSlice';

const COLOR = { success: '#22c55e', danger: '#ef4444', warning: '#f59e0b', info: '#3d7fff' };

export default function NotificationToast() {
  const { list } = useSelector(s => s.notifications);
  const dispatch = useDispatch();

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {list.map(n => (
        <div key={n.id} onClick={() => dispatch(remove(n.id))} style={{
          background: '#1c2030', border: `1px solid ${COLOR[n.type] || COLOR.info}40`,
          borderLeft: `3px solid ${COLOR[n.type] || COLOR.info}`,
          borderRadius: 10, padding: '12px 16px', minWidth: 260, maxWidth: 360,
          color: '#f0f2f8', fontSize: 13, cursor: 'pointer',
          animation: 'fadeUp 0.2s ease both', boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        }}>
          {n.message}
        </div>
      ))}
    </div>
  );
}