import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserPlus, Mail, Lock, User, BookOpen, GraduationCap, Users, Briefcase } from 'lucide-react';

const ROLES = [
  { key:'Admin',   label:'Admin',   icon:<Users size={17}/>,          color:'#ff2d78' },
  { key:'Teacher', label:'Teacher', icon:<Briefcase size={17}/>,      color:'#9d4edd' },
  { key:'Student', label:'Student', icon:<GraduationCap size={17}/>,  color:'#00d4ff' },
];

export default function Signup() {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'Student', department:'', subject:'' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSignup = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setIsLoading(true);
    try {
      const res  = await fetch('/api/auth/register', {
        method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      toast.success('Account created! Please sign in.', {
        style:{ background:'#16161e', color:'#f0f0ff', border:'1px solid rgba(0,255,136,0.3)' }
      });
      navigate('/login');
    } catch (err) {
      toast.error(err.message, { style:{ background:'#16161e', color:'#f0f0ff' } });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div style={{ position:'fixed', inset:0, pointerEvents:'none', overflow:'hidden', zIndex:0 }}>
        <motion.div animate={{ scale:[1,1.1,1], opacity:[0.3,0.5,0.3] }} transition={{ duration:7, repeat:Infinity }}
          style={{ position:'absolute', top:'-10%', right:'-10%', width:'450px', height:'450px', borderRadius:'50%',
            background:'radial-gradient(circle, rgba(157,78,221,0.1) 0%, transparent 70%)' }} />
      </div>

      <motion.div
        initial={{ opacity:0, scale:0.95, y:30 }}
        animate={{ opacity:1, scale:1, y:0 }}
        transition={{ duration:0.45 }}
        className="auth-card"
        style={{ maxWidth:'440px', position:'relative', zIndex:1 }}
      >
        <div className="text-center mb-5">
          <div className="brand-icon" style={{ width:52, height:52, margin:'0 auto 1rem', borderRadius:'1rem',
            background:'linear-gradient(135deg, rgba(0,212,255,0.2), rgba(157,78,221,0.2))',
            border:'1px solid rgba(0,212,255,0.3)', boxShadow:'0 0 24px rgba(0,212,255,0.15)' }}>
            <BookOpen size={26} style={{ color:'var(--neon-cyan)' }} />
          </div>
          <h1 className="text-2xl text-gradient" style={{ fontFamily:'Space Grotesk' }}>Create Account</h1>
          <p className="text-secondary text-sm mt-1">Join EduLytix Portal</p>
        </div>

        {/* Role Picker */}
        <div className="mb-4">
          <p className="input-label mb-2">I am a…</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.5rem' }}>
            {ROLES.map(r => (
              <button key={r.key} type="button" onClick={() => update('role', r.key)}
                style={{
                  padding:'0.65rem 0.35rem', borderRadius:'var(--radius-md)',
                  border:`1px solid ${form.role===r.key ? r.color+'55' : 'var(--border-color)'}`,
                  background: form.role===r.key ? r.color+'18' : 'var(--bg-elevated)',
                  color: form.role===r.key ? r.color : 'var(--text-secondary)',
                  cursor:'pointer', transition:'all 0.2s', fontFamily:'inherit', fontWeight:600, fontSize:'0.78rem',
                  display:'flex', flexDirection:'column', alignItems:'center', gap:'0.3rem',
                  boxShadow: form.role===r.key ? `0 0 12px ${r.color}22` : 'none',
                }}>
                <span style={{ color: form.role===r.key ? r.color : 'var(--text-muted)' }}>{r.icon}</span>
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSignup} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          {/* Name */}
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <div className="input-icon-wrap">
              <User size={15} className="input-icon text-muted" />
              <input className="text-input" type="text" required placeholder="Your full name"
                value={form.name} onChange={e=>update('name',e.target.value)} />
            </div>
          </div>

          {/* Email */}
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div className="input-icon-wrap">
              <Mail size={15} className="input-icon text-muted" />
              <input className="text-input" type="email" required placeholder="you@institution.edu"
                value={form.email} onChange={e=>update('email',e.target.value)} />
            </div>
          </div>

          {/* Password */}
          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="input-icon-wrap">
              <Lock size={15} className="input-icon text-muted" />
              <input className="text-input" type="password" required placeholder="Min. 6 characters"
                value={form.password} onChange={e=>update('password',e.target.value)} />
            </div>
          </div>

          {/* Conditional fields */}
          {form.role === 'Student' && (
            <div className="input-group">
              <label className="input-label">Department</label>
              <input className="text-input" placeholder="e.g. Computer Science"
                value={form.department} onChange={e=>update('department',e.target.value)} />
            </div>
          )}
          {form.role === 'Teacher' && (
            <div className="input-group">
              <label className="input-label">Subject Specialization</label>
              <input className="text-input" placeholder="e.g. Mathematics"
                value={form.subject} onChange={e=>update('subject',e.target.value)} />
            </div>
          )}

          <motion.button type="submit" className="btn btn-primary w-full btn-lg"
            style={{ marginTop:'0.5rem' }} disabled={isLoading} whileTap={{ scale:0.98 }}>
            {isLoading ? 'Creating Account...' : (
              <span className="flex items-center gap-2"><UserPlus size={16}/> Create Account</span>
            )}
          </motion.button>
        </form>

        <div className="neon-line" style={{ margin:'1.25rem 0 1rem' }} />
        <p className="text-center text-sm text-secondary">
          Already have an account?{' '}
          <Link to="/login" style={{ color:'var(--neon-purple)', fontWeight:600, textDecoration:'none' }}>Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
}
