import React from 'react';
import { motion } from 'framer-motion';

// ─── Page Transition ──────────────────────────────
export const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -12 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
    style={{ height: '100%' }}
  >
    {children}
  </motion.div>
);

// ─── Skeleton ────────────────────────────────────
export const SkeletonBox = ({ width = '100%', height = '20px', style = {} }) => (
  <div className="skeleton" style={{ width, height, ...style }} />
);

export const SkeletonDashboard = () => (
  <div className="page-body">
    {/* Header skeleton */}
    <div className="flex justify-between items-center mb-6">
      <div>
        <SkeletonBox height="28px" width="220px" />
        <SkeletonBox height="14px" width="160px" style={{ marginTop: '0.5rem' }} />
      </div>
      <SkeletonBox height="36px" width="140px" />
    </div>
    {/* Stat cards */}
    <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))' }}>
      {[...Array(4)].map((_, i) => (
        <SkeletonBox key={i} height="120px" style={{ borderRadius: 'var(--radius-xl)' }} />
      ))}
    </div>
    {/* Main content */}
    <SkeletonBox height="340px" style={{ borderRadius: 'var(--radius-lg)' }} />
  </div>
);

// ─── Modal Wrapper ────────────────────────────────
export const Modal = ({ isOpen, onClose, title, children, maxWidth = '520px' }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        className="modal-box"
        style={{ maxWidth }}
        initial={{ opacity: 0, scale: 0.93, y: 20 }}
        animate={{ opacity: 1, scale: 1,    y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 20 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
      >
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ padding: '0.35rem' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────
export const StatCard = ({ icon, label, value, color, bg, change, changeUp = true }) => (
  <motion.div
    className="stat-card"
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
    style={{ '--accent': color }}
  >
    <div
      className="stat-icon"
      style={{ background: bg, color, border: `1px solid ${color}33`, boxShadow: `0 0 12px ${color}22` }}
    >
      {icon}
    </div>
    <div style={{ flex: 1 }}>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color }}>{value}</div>
      {change !== undefined && (
        <div className="stat-change" style={{ color: changeUp ? 'var(--success-color)' : 'var(--danger-color)' }}>
          {changeUp ? '▲' : '▼'} {change}
        </div>
      )}
    </div>
  </motion.div>
);

// ─── Empty State ──────────────────────────────────
export const EmptyState = ({ icon, title, subtitle }) => (
  <div className="empty-state">
    {icon}
    <h3>{title}</h3>
    {subtitle && <p>{subtitle}</p>}
  </div>
);

// ─── Progress Bar ─────────────────────────────────
export const ProgressBar = ({ value, max = 100, color = 'var(--neon-purple)', size = '' }) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={`progress-wrap ${size}`}>
      <motion.div
        className="progress-fill"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.1 }}
      />
    </div>
  );
};

// ─── Score Badge ──────────────────────────────────
export const ScoreBadge = ({ score }) => {
  const s = parseFloat(score) || 0;
  if (s >= 80) return <span className="badge badge-success">{s}%</span>;
  if (s >= 60) return <span className="badge badge-warning">{s}%</span>;
  return <span className="badge badge-danger">{s}%</span>;
};

// ─── Attendance Badge ─────────────────────────────
export const AttBadge = ({ pct }) => {
  const p = parseFloat(pct) || 0;
  if (p >= 75) return <span className="badge badge-success">{p}%</span>;
  if (p >= 60) return <span className="badge badge-warning">{p}%</span>;
  return <span className="badge badge-danger">{p}%</span>;
};
