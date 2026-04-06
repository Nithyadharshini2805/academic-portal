import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

/* ── Demo credentials – click "Use" to auto-fill ── */
const DEMO_USERS = [
  { role: 'Admin',   email: 'admin@edulytix.edu',   password: 'password123', color: '#ff2d78', bg: 'rgba(255,45,120,0.12)',   icon: '🛡️' },
  { role: 'Teacher', email: 'smith@teacher.edu',    password: 'password123', color: '#9d4edd', bg: 'rgba(157,78,221,0.12)',  icon: '👨‍🏫' },
  { role: 'Teacher', email: 'johnson@teacher.edu',  password: 'password123', color: '#9d4edd', bg: 'rgba(157,78,221,0.12)',  icon: '👩‍🏫' },
  { role: 'Teacher', email: 'patel@teacher.edu',    password: 'password123', color: '#9d4edd', bg: 'rgba(157,78,221,0.12)',  icon: '👩‍🏫' },
  { role: 'Student', email: 'emily@student.edu',    password: 'password123', color: '#00d4ff', bg: 'rgba(0,212,255,0.12)',   icon: '🎓' },
  { role: 'Student', email: 'raj@student.edu',      password: 'password123', color: '#00d4ff', bg: 'rgba(0,212,255,0.12)',   icon: '🎓' },
  { role: 'Student', email: 'priya@student.edu',    password: 'password123', color: '#00d4ff', bg: 'rgba(0,212,255,0.12)',   icon: '🎓' },
  { role: 'Student', email: 'arjun@student.edu',    password: 'password123', color: '#00d4ff', bg: 'rgba(0,212,255,0.12)',   icon: '🎓' },
];

/* Feature bullets for left panel */
const FEATURES = [
  { icon: '🔐', text: 'Role-based secure access control' },
  { icon: '📊', text: 'Real-time academic performance tracking' },
  { icon: '📋', text: 'Assignment management and grading' },
  { icon: '📈', text: 'Interactive visual analytics dashboards' },
  { icon: '📚', text: 'Course and enrollment management' },
  { icon: '🔔', text: 'Instant notifications via Socket.io' },
];

export default function Login() {
  const [email,     setEmail]     = useState('');
  const [password,  setPassword]  = useState('');
  const [loading,   setLoading]   = useState(false);
  const [showAll,   setShowAll]   = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  /* Quick-fill from demo card */
  const useDemoCredential = (cred) => {
    setEmail(cred.email);
    setPassword(cred.password);
    toast(`Filled: ${cred.role} — ${cred.email}`, { icon: cred.icon, duration: 2500,
      style: { background: '#1e1e2a', color: '#f0f0ff', border: `1px solid ${cred.color}55` } });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const text = await res.text();
      let data = null;
      if (text) {
        try {
          data = JSON.parse(text);
        } catch {
          throw new Error('Invalid server response');
        }
      }

      if (!res.ok) {
        const message = data?.error || data?.message || 'Login failed';
        throw new Error(message);
      }
      if (!data || !data.token) throw new Error('Login failed: empty token response');

      login({ token: data.token, role: data.role, name: data.name, id: data.id });
      toast.success(`Welcome, ${data.name}! 🚀`, {
        style: { background: '#16161e', color: '#f0f0ff', border: '1px solid rgba(0,212,255,0.3)' }
      });
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Login failed', {
        style: { background: '#16161e', color: '#f0f0ff', border: '1px solid rgba(255,45,120,0.3)' }
      });
    } finally {
      setLoading(false);
    }
  };

  // Show only first of each role by default, or all if showAll
  const visibleDemo = showAll
    ? DEMO_USERS
    : [DEMO_USERS[0], DEMO_USERS[1], DEMO_USERS[4]]; // admin, smith, emily

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      fontFamily: "'Inter', 'Space Grotesk', sans-serif",
      background: '#0a0a0f',
    }}>
      {/* ═══ LEFT PANEL ═══════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: '3rem 4rem',
          background: 'linear-gradient(145deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
          position: 'relative', overflow: 'hidden',
          minHeight: '100vh',
        }}
      >
        {/* Background glow orbs */}
        <motion.div animate={{ scale: [1,1.15,1], opacity: [0.3,0.5,0.3] }} transition={{ duration: 6, repeat: Infinity }}
          style={{ position:'absolute', top:'-10%', right:'-5%', width:400, height:400, borderRadius:'50%',
            background:'radial-gradient(circle, rgba(157,78,221,0.25) 0%, transparent 70%)', pointerEvents:'none' }} />
        <motion.div animate={{ scale: [1,1.2,1], opacity: [0.2,0.4,0.2] }} transition={{ duration: 8, repeat: Infinity, delay:2 }}
          style={{ position:'absolute', bottom:'-15%', left:'-10%', width:600, height:600, borderRadius:'50%',
            background:'radial-gradient(circle, rgba(0,212,255,0.12) 0%, transparent 70%)', pointerEvents:'none' }} />

        {/* Logo */}
        <motion.div initial={{ opacity:0, y:-20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.2 }}
          style={{ marginBottom:'2.5rem' }}>
          <div style={{
            display:'inline-flex', alignItems:'center', gap:'0.75rem',
            background:'rgba(255,255,255,0.07)', backdropFilter:'blur(10px)',
            border:'1px solid rgba(255,255,255,0.12)', borderRadius:14,
            padding:'0.6rem 1.1rem',
          }}>
            <span style={{ fontSize:'1.5rem' }}>🎓</span>
            <span style={{ color:'#a78bfa', fontWeight:700, fontSize:'0.95rem', letterSpacing:'0.05em' }}>EduLytix Portal</span>
          </div>
        </motion.div>

        {/* Main Headline */}
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.3 }}>
          <h1 style={{
            fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontWeight:800, lineHeight:1.15,
            color: 'white', marginBottom:'1rem', letterSpacing:'-0.02em',
            fontFamily: "'Space Grotesk', sans-serif",
          }}>
            Student Learning<br />
            <span style={{ background:'linear-gradient(135deg, #a78bfa, #60a5fa)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
              Continuity System
            </span>
          </h1>
          <p style={{ color:'rgba(255,255,255,0.6)', fontSize:'1rem', lineHeight:1.7, maxWidth:440, marginBottom:'2rem' }}>
            A unified academic platform for institutions to manage students, courses, attendance, assignments, and performance analytics — all in one place.
          </p>
        </motion.div>

        {/* Feature List */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.5 }}
          style={{ display:'flex', flexDirection:'column', gap:'0.9rem' }}>
          {FEATURES.map((f, i) => (
            <motion.div key={i} initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} transition={{ delay:0.5 + i*0.07 }}
              style={{ display:'flex', alignItems:'center', gap:'0.85rem' }}>
              <div style={{
                width:36, height:36, borderRadius:10, flexShrink:0,
                background:'rgba(255,255,255,0.07)', border:'1px solid rgba(255,255,255,0.1)',
                display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1rem',
                backdropFilter:'blur(4px)',
              }}>
                {f.icon}
              </div>
              <span style={{ color:'rgba(255,255,255,0.75)', fontSize:'0.9rem', fontWeight:500 }}>{f.text}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom badge */}
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:1 }}
          style={{ marginTop:'3rem', display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
          {['🔒 JWT Auth','⚡ Socket.io','📊 Recharts','🗄️ MySQL'].map(tag => (
            <span key={tag} style={{
              padding:'0.3rem 0.75rem', borderRadius:20,
              background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)',
              color:'rgba(255,255,255,0.5)', fontSize:'0.75rem', fontWeight:600,
            }}>{tag}</span>
          ))}
        </motion.div>
      </motion.div>

      {/* ═══ RIGHT PANEL ══════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity:0, x:40 }}
        animate={{ opacity:1, x:0 }}
        transition={{ duration:0.6 }}
        style={{
          width: 'min(520px, 45vw)',
          display:'flex', flexDirection:'column', justifyContent:'center',
          padding:'3rem', background:'#111117', position:'relative', overflowY:'auto',
          borderLeft:'1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom:'2rem' }}>
          <h2 style={{ fontSize:'1.75rem', fontWeight:800, color:'#f0f0ff', marginBottom:'0.4rem', fontFamily:"'Space Grotesk',sans-serif" }}>
            Welcome back 👋
          </h2>
          <p style={{ color:'#8888aa', fontSize:'0.9rem' }}>Sign in to access your personalized dashboard</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} style={{ display:'flex', flexDirection:'column', gap:'1.1rem', marginBottom:'2rem' }}>
          {/* Email */}
          <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
            <label style={{ fontSize:'0.8rem', fontWeight:600, color:'#8888aa', letterSpacing:'0.04em' }}>EMAIL ADDRESS</label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:'1rem', top:'50%', transform:'translateY(-50%)', fontSize:'1rem' }}>📧</span>
              <input
                type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@institution.edu"
                style={{
                  width:'100%', padding:'0.8rem 1rem 0.8rem 2.75rem',
                  borderRadius:12, border:'1px solid rgba(255,255,255,0.08)',
                  background:'rgba(255,255,255,0.04)', color:'#f0f0ff',
                  fontSize:'0.9rem', outline:'none', fontFamily:'inherit',
                  transition:'all 0.2s', boxSizing:'border-box',
                }}
                onFocus={e => { e.target.style.borderColor='#9d4edd'; e.target.style.boxShadow='0 0 0 3px rgba(157,78,221,0.12)'; }}
                onBlur={e  => { e.target.style.borderColor='rgba(255,255,255,0.08)'; e.target.style.boxShadow='none'; }}
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem' }}>
            <label style={{ fontSize:'0.8rem', fontWeight:600, color:'#8888aa', letterSpacing:'0.04em' }}>PASSWORD</label>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:'1rem', top:'50%', transform:'translateY(-50%)', fontSize:'1rem' }}>🔒</span>
              <input
                type="password" required value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                style={{
                  width:'100%', padding:'0.8rem 1rem 0.8rem 2.75rem',
                  borderRadius:12, border:'1px solid rgba(255,255,255,0.08)',
                  background:'rgba(255,255,255,0.04)', color:'#f0f0ff',
                  fontSize:'0.9rem', outline:'none', fontFamily:'inherit',
                  transition:'all 0.2s', boxSizing:'border-box',
                }}
                onFocus={e => { e.target.style.borderColor='#9d4edd'; e.target.style.boxShadow='0 0 0 3px rgba(157,78,221,0.12)'; }}
                onBlur={e  => { e.target.style.borderColor='rgba(255,255,255,0.08)'; e.target.style.boxShadow='none'; }}
              />
            </div>
          </div>

          {/* Sign In Button */}
          <motion.button
            type="submit" disabled={loading}
            whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
            style={{
              padding:'0.9rem', borderRadius:12, border:'none', cursor:'pointer',
              background: loading ? '#555' : 'linear-gradient(135deg, #7c3aed, #2563eb)',
              color:'white', fontWeight:700, fontSize:'1rem', fontFamily:'inherit',
              boxShadow: loading ? 'none' : '0 6px 24px rgba(124,58,237,0.4)',
              transition:'all 0.2s', marginTop:'0.25rem',
              display:'flex', alignItems:'center', justifyContent:'center', gap:'0.5rem',
            }}
          >
            {loading ? (
              <>
                <motion.span animate={{ rotate:360 }} transition={{ duration:0.8, repeat:Infinity, ease:'linear' }}
                  style={{ display:'inline-block', width:18, height:18, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%' }} />
                Signing In...
              </>
            ) : '→  Sign In'}
          </motion.button>
        </form>

        {/* Divider */}
        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1.5rem' }}>
          <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.07)' }} />
          <span style={{ color:'#55556a', fontSize:'0.78rem', whiteSpace:'nowrap' }}>DEMO CREDENTIALS</span>
          <div style={{ flex:1, height:1, background:'rgba(255,255,255,0.07)' }} />
        </div>

        {/* Demo Credential Cards */}
        <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', marginBottom:'1rem' }}>
          {visibleDemo.map((cred, i) => (
            <motion.div key={i}
              initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }}
              style={{
                display:'flex', alignItems:'center', justifyContent:'space-between',
                padding:'0.65rem 0.9rem', borderRadius:10,
                background: cred.bg, border:`1px solid ${cred.color}33`,
                cursor:'pointer', transition:'all 0.15s',
              }}
              onClick={() => useDemoCredential(cred)}
              onMouseEnter={e => { e.currentTarget.style.borderColor = cred.color + '77'; e.currentTarget.style.transform = 'translateX(3px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = cred.color + '33'; e.currentTarget.style.transform = 'translateX(0)'; }}
            >
              <div style={{ display:'flex', alignItems:'center', gap:'0.7rem' }}>
                <span>{cred.icon}</span>
                <div>
                  <p style={{ fontSize:'0.78rem', fontWeight:700, color:cred.color, margin:0, lineHeight:1.2 }}>{cred.role}</p>
                  <p style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.45)', margin:0 }}>{cred.email}</p>
                </div>
              </div>
              <span style={{
                padding:'0.2rem 0.6rem', borderRadius:6, fontSize:'0.7rem', fontWeight:700,
                background: cred.color + '22', color: cred.color,
                border:`1px solid ${cred.color}33`,
              }}>Use →</span>
            </motion.div>
          ))}
        </div>

        {/* Toggle show all */}
        <button
          onClick={() => setShowAll(s => !s)}
          style={{
            background:'none', border:'none', color:'#8888aa', fontSize:'0.78rem',
            cursor:'pointer', textAlign:'center', marginBottom:'1.5rem',
            textDecoration:'underline', fontFamily:'inherit',
          }}
        >
          {showAll ? '▲ Show less' : `▼ Show all ${DEMO_USERS.length} demo accounts`}
        </button>

        {/* Helper info */}
        <div style={{
          padding:'0.75rem 1rem', borderRadius:10,
          background:'rgba(0,212,255,0.06)', border:'1px solid rgba(0,212,255,0.12)',
          marginBottom:'1.5rem',
        }}>
          <p style={{ fontSize:'0.78rem', color:'rgba(0,212,255,0.8)', margin:0 }}>
            💡 All demo accounts use password: <strong>password123</strong>
          </p>
        </div>

        {/* Register link */}
        <p style={{ textAlign:'center', fontSize:'0.85rem', color:'#55556a' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color:'#a78bfa', fontWeight:600, textDecoration:'none' }}>
            Register Here →
          </Link>
        </p>
      </motion.div>

      {/* Mobile: stack vertically */}
      <style>{`
        @media (max-width: 768px) {
          div[style*="flex: 1"] { display: none !important; }
          div[style*="min(520px"] { width: 100% !important; min-height: 100vh; border-left: none !important; }
        }
      `}</style>
    </div>
  );
}
