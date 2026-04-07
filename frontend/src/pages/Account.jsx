import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PageTransition } from '../components/UiUtils';
import {
  User, Mail, Shield, BookOpen, Phone, Hash, Calendar, LogOut, Bell, Settings, Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Account() {
  const { user, logout } = useAuth();
  const [notifEnabled, setNotifEnabled] = useState(true);

  const roleColor = user.role === 'Admin' ? '#ff2d78' : user.role === 'Teacher' ? '#9d4edd' : '#00d4ff';
  const roleEmoji = user.role === 'Admin' ? '🛡️' : user.role === 'Teacher' ? '👨‍🏫' : '🎓';

  const handleSignOut = () => {
    logout();
    toast('Signed out successfully', { icon: '👋' });
  };

  return (
    <PageTransition>
      <div className="page-header">
        <div>
          <h1 className="page-title text-gradient">Account</h1>
          <p className="page-subtitle">Your profile and settings</p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="card mb-6" style={{
        background: 'linear-gradient(135deg, rgba(157,78,221,0.15) 0%, rgba(0,212,255,0.1) 100%)',
        border: '1px solid rgba(157,78,221,0.2)',
      }}>
        <div className="flex items-center gap-4 flex-wrap">
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: `linear-gradient(135deg, ${roleColor}, ${roleColor}88)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.8rem', fontWeight: 800, color: 'white', flexShrink: 0,
            boxShadow: `0 0 30px ${roleColor}44`,
          }}>
            {user.name?.charAt(0) || 'U'}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>{user.name}</h2>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="badge" style={{
                background: roleColor + '22', color: roleColor,
                border: `1px solid ${roleColor}33`, fontSize: '0.78rem',
              }}>{roleEmoji} {user.role}</span>
              <span className="badge badge-success">Active</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {/* Profile Details */}
        <div className="card">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <User size={18} style={{ color: 'var(--neon-cyan)' }} /> Profile Information
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[
              { icon: <User size={16} />, label: 'Full Name', value: user.name },
              { icon: <Mail size={16} />, label: 'Email', value: user.email || '—' },
              { icon: <Shield size={16} />, label: 'Role', value: user.role },
              { icon: <Hash size={16} />, label: 'User ID', value: `#${user.id || '—'}` },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3" style={{
                padding: '0.75rem 1rem', background: 'var(--bg-elevated)',
                borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
              }}>
                <span style={{ color: 'var(--text-muted)' }}>{item.icon}</span>
                <div style={{ flex: 1 }}>
                  <p className="text-xs text-muted">{item.label}</p>
                  <p className="font-semibold text-sm">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="card">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Settings size={18} style={{ color: 'var(--neon-yellow)' }} /> Settings
          </h3>

          {/* Notification Toggle */}
          <div className="flex justify-between items-center" style={{
            padding: '1rem', background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
            marginBottom: '0.75rem',
          }}>
            <div className="flex items-center gap-3">
              <div style={{ padding: '0.5rem', background: 'rgba(0,255,136,0.12)', borderRadius: '0.5rem', color: 'var(--neon-green)' }}>
                <Bell size={16} />
              </div>
              <div>
                <p className="font-semibold text-sm">Push Notifications</p>
                <p className="text-xs text-muted">Receive real-time alerts</p>
              </div>
            </div>
            <button
              onClick={() => { setNotifEnabled(n => !n); toast(notifEnabled ? 'Notifications disabled' : 'Notifications enabled'); }}
              style={{
                width: 48, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer',
                background: notifEnabled ? 'var(--neon-green)' : 'var(--bg-card)',
                position: 'relative', transition: 'background 0.2s',
                boxShadow: notifEnabled ? '0 0 12px rgba(0,255,136,0.3)' : 'inset 0 1px 3px rgba(0,0,0,0.4)',
              }}
            >
              <motion.div
                animate={{ x: notifEnabled ? 22 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                style={{
                  width: 22, height: 22, borderRadius: '50%', background: 'white',
                  position: 'absolute', top: 2,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
                }}
              />
            </button>
          </div>

          {/* Theme Info */}
          <div className="flex justify-between items-center" style={{
            padding: '1rem', background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
            marginBottom: '0.75rem',
          }}>
            <div className="flex items-center gap-3">
              <div style={{ padding: '0.5rem', background: 'rgba(157,78,221,0.12)', borderRadius: '0.5rem', color: 'var(--neon-purple)' }}>
                <Sparkles size={16} />
              </div>
              <div>
                <p className="font-semibold text-sm">Theme</p>
                <p className="text-xs text-muted">Dark Neon (Active)</p>
              </div>
            </div>
            <span className="badge badge-purple">Dark</span>
          </div>

          {/* Tech Stack */}
          <div style={{
            padding: '1rem', background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
            marginBottom: '1.5rem',
          }}>
            <p className="text-sm font-semibold mb-2">Tech Stack</p>
            <div className="flex gap-2 flex-wrap">
              {['React', 'Node.js', 'MySQL', 'Socket.io', 'JWT', 'Recharts'].map(t => (
                <span key={t} style={{
                  padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)',
                  background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-color)',
                  fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)',
                }}>{t}</span>
              ))}
            </div>
          </div>

          {/* Sign Out */}
          <button className="btn btn-danger w-full" onClick={handleSignOut}
            style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </PageTransition>
  );
}
