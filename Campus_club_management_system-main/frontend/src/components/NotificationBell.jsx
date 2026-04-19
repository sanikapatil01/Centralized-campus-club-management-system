import { useState, useEffect, useRef } from 'react';
import api from '../services/api';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  async function fetchNotifications() {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.notifications.filter(n => !n.read).length);
    } catch (err) { console.error(err); }
  }

  async function markAsRead(id) {
    await api.put(`/notifications/${id}/read`);
    fetchNotifications();
  }

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button className="btn btn-ghost" onClick={() => setOpen(!open)} style={{ position: 'relative' }}>
        🔔 {unreadCount > 0 && <span style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--danger)', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '10px' }}>{unreadCount}</span>}
      </button>
      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '40px', width: '280px', background: 'var(--card)',
          border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)', zIndex: 100, maxHeight: '400px', overflowY: 'auto'
        }}>
          {notifications.length === 0 ? (
            <p className="muted" style={{ padding: '12px' }}>No notifications</p>
          ) : (
            notifications.map(n => (
              <div key={n._id} style={{ padding: '12px', borderBottom: '1px solid var(--border)', background: n.read ? 'transparent' : 'var(--primary-light)' }}>
                <p style={{ fontWeight: 600, fontSize: '0.8rem' }}>{n.title}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{n.message}</p>
                {!n.read && <button className="btn btn-sm btn-ghost" onClick={() => markAsRead(n._id)}>Mark read</button>}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}