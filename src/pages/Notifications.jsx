import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageTransition, EmptyState } from '../components/UiUtils';
import { Bell, Check, CheckCheck, Trash2, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const headers = { 'Authorization': `Bearer ${user.token}`, 'Content-Type': 'application/json' };

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/student/notifications', { headers });
      const data = await res.json();
      setNotifications(data.notifications || []);
    } catch { toast.error('Failed to load notifications'); }
    finally { setLoading(false); }
  }, [user.token]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markRead = async (id) => {
    try {
      await fetch(`/api/student/notifications/${id}/read`, { method: 'PUT', headers });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch { toast.error('Failed to update'); }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/student/notifications/read-all', { method: 'PUT', headers });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      toast.success('All notifications marked as read');
    } catch { toast.error('Failed to update'); }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const timeAgo = (dateStr) => {
    const d = new Date(dateStr);
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <PageTransition>
      <div className="page-header">
        <div>
          <h1 className="page-title text-gradient">Notifications</h1>
          <p className="page-subtitle">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'You\'re all caught up'}
          </p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-sm" onClick={fetchNotifications}>
            <RefreshCw size={14} /> Refresh
          </button>
          {unreadCount > 0 && (
            <button className="btn btn-primary btn-sm" onClick={markAllRead}>
              <CheckCheck size={14} /> Mark All Read
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 80, borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={<Bell size={48} />}
            title="No notifications"
            subtitle="You'll receive notifications when teachers update your marks or add assignments"
          />
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <AnimatePresence>
            {notifications.map((n, i) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="card"
                style={{
                  padding: '1rem 1.25rem',
                  borderLeft: `3px solid ${n.is_read ? 'var(--border-color)' : 'var(--neon-purple)'}`,
                  opacity: n.is_read ? 0.7 : 1,
                  background: n.is_read ? 'var(--bg-card)' : 'rgba(157,78,221,0.06)',
                }}
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex items-start gap-3" style={{ flex: 1 }}>
                    <div style={{
                      padding: '0.5rem', borderRadius: '0.5rem', flexShrink: 0,
                      background: n.is_read ? 'var(--bg-elevated)' : 'rgba(157,78,221,0.15)',
                      color: n.is_read ? 'var(--text-muted)' : 'var(--neon-purple)',
                    }}>
                      <Bell size={16} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p className="text-sm" style={{
                        color: n.is_read ? 'var(--text-secondary)' : 'var(--text-primary)',
                        fontWeight: n.is_read ? 400 : 600,
                      }}>{n.message}</p>
                      <p className="text-xs text-muted mt-1">{timeAgo(n.created_at)}</p>
                    </div>
                  </div>
                  {!n.is_read && (
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => markRead(n.id)}
                      title="Mark as read"
                      style={{ padding: '0.3rem', color: 'var(--neon-green)' }}
                    >
                      <Check size={16} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </PageTransition>
  );
}
