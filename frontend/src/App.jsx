import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Toaster, toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';

// Icons
import {
  LayoutDashboard, Users, BookOpen, LogOut, Bell, GraduationCap,
  ClipboardList, CheckCircle, BarChart3, Award, Settings,
  TrendingUp, Activity, FileText, ChevronRight, Sparkles
} from 'lucide-react';

// Pages
import Login   from './pages/Login';
import Signup  from './pages/Signup';
import AdminDashboard   from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Account          from './pages/Account';
import Notifications    from './pages/Notifications';

const socket = io('http://localhost:5000', { autoConnect: true });

/* ─────────────────────────────────────────────────── */
/*  Sidebar nav config per role                        */
/* ─────────────────────────────────────────────────── */
function getNavConfig(role, activeTab, setActiveTab) {
  if (role === 'Admin') return [
    { section: 'OVERVIEW' },
    { key:'overview',    label:'Dashboard',    icon:<LayoutDashboard size={18}/>,  color:'var(--neon-purple)' },
    { key:'analytics',   label:'Analytics',    icon:<BarChart3 size={18}/>,        color:'var(--neon-cyan)' },
    { section: 'MANAGEMENT' },
    { key:'users',       label:'Users',        icon:<Users size={18}/>,            color:'var(--neon-cyan)' },
    { key:'courses',     label:'Courses',      icon:<BookOpen size={18}/>,         color:'var(--neon-yellow)' },
    { key:'enrollments', label:'Enrollments',  icon:<GraduationCap size={18}/>,    color:'var(--neon-green)' },
    { section: 'SETTINGS' },
    { key:'account',     label:'Account',      icon:<Settings size={18}/>,         color:'var(--text-secondary)' },
  ];

  if (role === 'Teacher') return [
    { section: 'OVERVIEW' },
    { key:'overview',    label:'Dashboard',    icon:<LayoutDashboard size={18}/>,  color:'var(--neon-purple)' },
    { section: 'TEACHING' },
    { key:'roster',      label:'Student Roster',icon:<Users size={18}/>,           color:'var(--neon-cyan)' },
    { key:'attendance',  label:'Attendance',   icon:<CheckCircle size={18}/>,      color:'var(--neon-green)' },
    { key:'assignments', label:'Assignments',  icon:<ClipboardList size={18}/>,    color:'var(--neon-yellow)' },
    { key:'grades',      label:'Grade Summaries',icon:<BarChart3 size={18}/>,      color:'var(--neon-orange)' },
    { key:'marks',       label:'Marks',        icon:<Award size={18}/>,            color:'var(--neon-pink)' },
    { section: 'SETTINGS' },
    { key:'account',     label:'Account',      icon:<Settings size={18}/>,         color:'var(--text-secondary)' },
  ];

  if (role === 'Student') return [
    { section: 'MY ACADEMICS' },
    { key:'overview',    label:'Dashboard',    icon:<LayoutDashboard size={18}/>,  color:'var(--neon-purple)' },
    { key:'courses',     label:'My Courses',   icon:<BookOpen size={18}/>,         color:'var(--neon-cyan)' },
    { section: 'PERFORMANCE' },
    { key:'marks',       label:'My Marks',     icon:<Award size={18}/>,            color:'var(--neon-yellow)' },
    { key:'attendance',  label:'Attendance',   icon:<CheckCircle size={18}/>,      color:'var(--neon-green)' },
    { key:'assignments', label:'Assignments',  icon:<ClipboardList size={18}/>,    color:'var(--neon-pink)' },
    { section: 'OTHER' },
    { key:'notifications',label:'Notifications',icon:<Bell size={18}/>,            color:'var(--neon-orange)' },
    { key:'account',     label:'Account',      icon:<Settings size={18}/>,         color:'var(--text-secondary)' },
  ];

  return [];
}

/* ─────────────────────────────────────────────────── */
/*  Sidebar Component                                  */
/* ─────────────────────────────────────────────────── */
function Sidebar({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();
  if (!user) return null;

  const navConfig = getNavConfig(user.role, activeTab, setActiveTab);
  const roleColor = user.role === 'Admin' ? '#ff2d78' : user.role === 'Teacher' ? '#9d4edd' : '#00d4ff';
  const roleInitial = user.name?.charAt(0)?.toUpperCase() || 'U';

  return (
    <motion.div className="sidebar" initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <Sparkles size={20} />
        </div>
        <span className="brand-name">EduLytix</span>
      </div>

      {/* Nav Items */}
      <div className="nav-links">
        {navConfig.map((item, idx) => {
          if (item.section) {
            return (
              <div key={`section-${idx}`} className="nav-section-label">{item.section}</div>
            );
          }
          const isActive = activeTab === item.key;
          return (
            <motion.button
              key={item.key}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(item.key)}
              whileTap={{ scale: 0.97 }}
              style={{ background:'none', border:'none', width:'100%', textAlign:'left' }}
            >
              <span style={{ color: isActive ? item.color : 'var(--text-muted)', transition:'color 0.2s' }}>
                {item.icon}
              </span>
              <span>{item.label}</span>
              {isActive && (
                <motion.span
                  className="ml-auto"
                  initial={{ opacity:0, x:-4 }}
                  animate={{ opacity:1, x:0 }}
                  style={{ color: item.color }}
                >
                  <ChevronRight size={14} />
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* User Footer */}
      <div className="sidebar-user" onClick={() => { logout(); toast('Signed out'); }}>
        <div className="avatar" style={{ background: roleColor + '22', color: roleColor, fontSize:'0.85rem', border:`1px solid ${roleColor}44` }}>
          {roleInitial}
        </div>
        <div className="user-info flex-col" style={{ overflow:'hidden', flex:1, minWidth:0 }}>
          <span className="text-sm font-semibold truncate" style={{ color:'var(--text-primary)' }}>{user.name}</span>
          <span className="text-xs" style={{ color: roleColor, fontWeight:600 }}>{user.role}</span>
        </div>
        <LogOut size={15} style={{ color:'var(--text-muted)', flexShrink:0 }} />
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────── */
/*  Top Bar                                            */
/* ─────────────────────────────────────────────────── */
function TopBar({ notifications, clearNotifs }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const roleColor = user.role === 'Admin' ? '#ff2d78' : user.role === 'Teacher' ? '#9d4edd' : '#00d4ff';

  return (
    <div className="topbar">
      <div>
        <span className="text-xs text-muted" style={{ letterSpacing:'0.05em', textTransform:'uppercase' }}>
          {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </span>
      </div>
      <div className="flex items-center gap-3">
        {/* Notification Bell */}
        <div style={{ position:'relative' }}>
          <button className="btn btn-ghost btn-sm" style={{ padding:'0.5rem', position:'relative' }}
            onClick={() => { setOpen(o=>!o); }}>
            <Bell size={18} />
            {notifications.length > 0 && <span className="notif-dot" />}
          </button>
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity:0, y:-8, scale:0.95 }}
                animate={{ opacity:1, y:0, scale:1 }}
                exit={{ opacity:0, y:-8, scale:0.95 }}
                transition={{ duration:0.15 }}
                style={{
                  position:'absolute', top:'calc(100% + 8px)', right:0,
                  width:'300px', background:'var(--bg-card)',
                  border:'1px solid var(--border-color)', borderRadius:'var(--radius-lg)',
                  boxShadow:'0 20px 40px rgba(0,0,0,0.5)', zIndex:300, overflow:'hidden',
                }}
              >
                <div className="flex justify-between items-center" style={{ padding:'0.9rem 1rem', borderBottom:'1px solid var(--border-color)' }}>
                  <span className="font-semibold text-sm">Notifications</span>
                  {notifications.length > 0 && (
                    <button className="btn btn-ghost btn-sm text-xs" onClick={() => { clearNotifs(); setOpen(false); }}>
                      Clear all
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div style={{ padding:'2rem', textAlign:'center' }}>
                    <Bell size={28} style={{ color:'var(--text-muted)', margin:'0 auto 0.5rem' }} />
                    <p className="text-sm text-muted">No new notifications</p>
                  </div>
                ) : notifications.map((n,i) => (
                  <div key={i} style={{ padding:'0.75rem 1rem', borderBottom:'1px solid var(--border-color)', fontSize:'0.84rem' }}>
                    <p style={{ color:'var(--text-primary)' }}>{n.message}</p>
                    <p className="text-xs text-muted mt-1">{n.time || 'Just now'}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Pill */}
        <div className="flex items-center gap-2" style={{
          background:'var(--bg-elevated)', border:'1px solid var(--border-color)',
          borderRadius:'var(--radius-full)', padding:'0.4rem 0.9rem 0.4rem 0.4rem',
        }}>
          <div className="avatar" style={{
            width:28, height:28, fontSize:'0.75rem',
            background: roleColor + '22', color: roleColor, border:`1px solid ${roleColor}44`
          }}>
            {user.name?.charAt(0)}
          </div>
          <span className="text-sm font-semibold">{user.name}</span>
          <span className="badge badge-purple" style={{ fontSize:'0.65rem', padding:'0.15rem 0.5rem' }}>{user.role}</span>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────── */
/*  Protected Route                                    */
/* ─────────────────────────────────────────────────── */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'Admin')   return <Navigate to="/admin" replace />;
    if (user.role === 'Teacher') return <Navigate to="/teacher" replace />;
    if (user.role === 'Student') return <Navigate to="/student" replace />;
  }
  return children;
};

/* ─────────────────────────────────────────────────── */
/*  Root Redirector                                    */
/* ─────────────────────────────────────────────────── */
const RootRedirector = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'Admin')   return <Navigate to="/admin" replace />;
  if (user.role === 'Teacher') return <Navigate to="/teacher" replace />;
  if (user.role === 'Student') return <Navigate to="/student" replace />;
  return null;
};

/* ─────────────────────────────────────────────────── */
/*  Main Layout                                        */
/* ─────────────────────────────────────────────────── */
function AppLayout() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [notifications, setNotifications] = useState([]);

  // Reset tab when role changes
  useEffect(() => { setActiveTab('overview'); }, [user?.role]);

  // Socket.io
  useEffect(() => {
    if (!user) return;
    socket.emit('register', user.id);
    socket.on('notification', (data) => {
      setNotifications(prev => [data, ...prev.slice(0, 9)]);
      toast.custom((t) => (
        <motion.div
          initial={{ opacity:0, x:40 }}
          animate={{ opacity:t.visible ? 1 : 0, x: t.visible ? 0 : 40 }}
          style={{
            background:'var(--bg-card)', border:'1px solid rgba(157,78,221,0.3)',
            borderRadius:'var(--radius-lg)', padding:'0.9rem 1.2rem',
            display:'flex', alignItems:'flex-start', gap:'0.75rem',
            maxWidth:'320px', boxShadow:'0 8px 32px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ background:'var(--primary-light)', padding:'0.5rem', borderRadius:'0.5rem', flexShrink:0 }}>
            <Bell size={16} style={{ color:'var(--neon-purple)' }} />
          </div>
          <div>
            <p className="font-semibold text-sm">{data.message || 'New notification'}</p>
            <p className="text-xs text-muted mt-1">Just now</p>
          </div>
        </motion.div>
      ), { duration:5000, position:'bottom-right' });
    });
    return () => socket.off('notification');
  }, [user]);

  if (!user) {
    return (
      <>
        <Toaster />
        <Routes>
          <Route path="/login"  element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="*"       element={<Navigate to="/login" />} />
        </Routes>
      </>
    );
  }

  return (
    <div className="app-container">
      <Toaster position="top-right" toastOptions={{
        style: { background:'var(--bg-card)', color:'var(--text-primary)', border:'1px solid var(--border-color)' }
      }} />
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main-content">
        <TopBar notifications={notifications} clearNotifs={() => setNotifications([])} />
        <div className="page-body">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/"        element={<RootRedirector />} />
              <Route path="/login"   element={<Navigate to="/" />} />
              <Route path="/signup"  element={<Navigate to="/" />} />
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <AdminDashboard activeTab={activeTab} setActiveTab={setActiveTab} />
                </ProtectedRoute>
              } />
              <Route path="/teacher" element={
                <ProtectedRoute allowedRoles={['Teacher']}>
                  <TeacherDashboard activeTab={activeTab} setActiveTab={setActiveTab} />
                </ProtectedRoute>
              } />
              <Route path="/student" element={
                <ProtectedRoute allowedRoles={['Student']}>
                  <StudentDashboard activeTab={activeTab} setActiveTab={setActiveTab} />
                </ProtectedRoute>
              } />
              {/* Legacy redirects */}
              <Route path="/admin-dashboard"   element={<Navigate to="/admin" replace />} />
              <Route path="/teacher-dashboard" element={<Navigate to="/teacher" replace />} />
              <Route path="/student-dashboard" element={<Navigate to="/student" replace />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────── */
/*  Root App                                           */
/* ─────────────────────────────────────────────────── */
export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout />
      </Router>
    </AuthProvider>
  );
}
