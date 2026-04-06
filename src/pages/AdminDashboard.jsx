import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PageTransition, SkeletonDashboard, StatCard, Modal, EmptyState, ProgressBar } from '../components/UiUtils';
import {
  Users, BookOpen, GraduationCap, Trash2, Plus, UserPlus, Activity,
  TrendingUp, Award, Search, RefreshCw, CheckCircle, BarChart3, AlertTriangle,
  Trophy, Target, Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, LineChart, Line
} from 'recharts';
import Account from './Account';

const COLORS = ['#9d4edd', '#00d4ff', '#00ff88', '#ffd60a', '#ff2d78', '#ff6b35'];

export default function AdminDashboard({ activeTab }) {
  const [stats,        setStats]        = useState({ total_students: 0, total_teachers: 0, total_courses: 0 });
  const [users,        setUsers]        = useState([]);
  const [courses,      setCourses]      = useState([]);
  const [teachers,     setTeachers]     = useState([]);
  const [studentsList, setStudentsList] = useState([]);
  const [subjectPerf,  setSubjectPerf]  = useState([]);
  const [gradesDist,   setGradesDist]   = useState([]);
  const [leaderboard,  setLeaderboard]  = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState('');

  const [modal,     setModal]     = useState(null);
  const [stdForm,   setStdForm]   = useState({ name:'', email:'', password:'', department:'', year:'', hall_ticket:'', phone:'' });
  const [tchForm,   setTchForm]   = useState({ name:'', email:'', password:'', subject:'' });
  const [crsForm,   setCrsForm]   = useState({ course_name:'', teacher_id:'' });
  const [enrForm,   setEnrForm]   = useState({ student_id:'', course_id:'' });

  const { user } = useAuth();
  const H = { Authorization: `Bearer ${user.token}`, 'Content-Type': 'application/json' };

  const fetchAll = useCallback(async () => {
    setLoading(true);

    const safeFetchJSON = async (url) => {
      try {
        const res = await fetch(url, { headers: H });
        if (!res.ok) return {};
        return await res.json();
      } catch (err) {
        return {};
      }
    };

    try {
      const [sRes, uRes, cRes, tRes, slRes, anRes, lbRes] = await Promise.all([
        safeFetchJSON('/api/admin/stats'),
        safeFetchJSON('/api/admin/users'),
        safeFetchJSON('/api/admin/courses'),
        safeFetchJSON('/api/admin/teachers'),
        safeFetchJSON('/api/admin/students-list'),
        safeFetchJSON('/api/analytics/performance'),
        safeFetchJSON('/api/analytics/leaderboard'),
      ]);

      setStats(sRes || {});
      setUsers((uRes || {}).users || []);
      setCourses((cRes || {}).courses || []);
      setTeachers((tRes || {}).teachers || []);
      setStudentsList((slRes || {}).students || []);
      setSubjectPerf(((anRes || {}).subject_performance) || []);
      setGradesDist(((anRes || {}).grade_distribution) || []);
      setLeaderboard(((lbRes || {}).leaderboard) || ((anRes || {}).leaderboard) || []);

    } catch (e) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [user.token]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const post = async (url, body, msg) => {
    try {
      const r = await fetch(url, { method: 'POST', headers: H, body: JSON.stringify(body) });
      const d = await r.json();
      if (r.ok) { toast.success(d.message || msg); return true; }
      toast.error(d.error || 'Error'); return false;
    } catch { toast.error('Connection error'); return false; }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (await post('/api/admin/add-student', stdForm, 'Student added!')) {
      setModal(null); setStdForm({ name:'', email:'', password:'', department:'', year:'', hall_ticket:'', phone:'' }); fetchAll();
    }
  };
  const handleAddTeacher = async (e) => {
    e.preventDefault();
    if (await post('/api/admin/add-teacher', tchForm, 'Teacher added!')) {
      setModal(null); setTchForm({ name:'', email:'', password:'', subject:'' }); fetchAll();
    }
  };
  const handleAddCourse = async (e) => {
    e.preventDefault();
    if (await post('/api/admin/add-course', crsForm, 'Course added!')) {
      setModal(null); setCrsForm({ course_name:'', teacher_id:'' }); fetchAll();
    }
  };
  const handleEnroll = async (e) => {
    e.preventDefault();
    if (await post('/api/admin/enroll-student', enrForm, 'Student enrolled!')) {
      setModal(null); setEnrForm({ student_id:'', course_id:'' }); fetchAll();
    }
  };
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      const r = await fetch(`/api/admin/delete-user/${id}`, { method:'DELETE', headers: H });
      const d = await r.json();
      if (r.ok) { toast.success(d.message); fetchAll(); }
      else toast.error(d.error);
    } catch { toast.error('Connection error'); }
  };

  if (loading) return <SkeletonDashboard />;
  if (activeTab === 'account') return <Account />;

  const filtered = users.filter(u =>
    (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (u.role || '').toLowerCase().includes(search.toLowerCase())
  );

  const pieData = gradesDist.length > 0 && gradesDist.some(d => d.value > 0) ? gradesDist : [];

  return (
    <PageTransition>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title text-gradient">Admin Control Panel</h1>
          <p className="page-subtitle">Manage users, courses, and enrollments</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn btn-secondary btn-sm" onClick={fetchAll}><RefreshCw size={14}/> Refresh</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setModal('enroll')}><CheckCircle size={14}/> Enroll</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setModal('course')}><BookOpen size={14}/> Add Course</button>
          <button className="btn btn-secondary btn-sm" onClick={() => setModal('teacher')}><UserPlus size={14}/> Add Teacher</button>
          <button className="btn btn-primary btn-sm"   onClick={() => setModal('student')}><Plus size={14}/> Add Student</button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))' }}>
        <StatCard icon={<GraduationCap size={22}/>} label="Total Students" value={stats.total_students ?? 0} color="#00d4ff" bg="rgba(0,212,255,0.12)" />
        <StatCard icon={<Users size={22}/>}          label="Total Teachers" value={stats.total_teachers ?? 0} color="#9d4edd" bg="rgba(157,78,221,0.12)" />
        <StatCard icon={<BookOpen size={22}/>}       label="Total Courses"  value={stats.total_courses ?? 0}  color="#ffd60a" bg="rgba(255,214,10,0.12)" />
        <StatCard icon={<Activity size={22}/>}      label="Active Users"   value={users.filter(u => u.status === 'Active').length} color="#00ff88" bg="rgba(0,255,136,0.12)" />
      </div>

      {/* ═══ OVERVIEW TAB ═══ */}
      {activeTab === 'overview' && (
        <>
          {subjectPerf.length > 0 || pieData.length > 0 ? (
            <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: '1fr 1fr' }}>
              {/* Bar Chart */}
              <div className="card">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <BarChart3 size={18} style={{ color:'var(--neon-cyan)' }}/> Subject Performance
                </h3>
                {subjectPerf.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={subjectPerf.map(s => ({ ...s, score: parseFloat(s.score || 0).toFixed(1) }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis domain={[0,100]} stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }} formatter={v => [`${v}%`,'Avg']} />
                      <Bar dataKey="score" radius={[6,6,0,0]}>
                        {subjectPerf.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <EmptyState icon={<BarChart3 size={32}/>} title="No marks data yet" />}
              </div>

              {/* Pie Chart */}
              <div className="card">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Award size={18} style={{ color:'var(--neon-yellow)' }}/> Grade Distribution
                </h3>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} innerRadius={42} dataKey="value" paddingAngle={3}>
                        {pieData.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }} />
                      <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color:'var(--text-secondary)', fontSize:11 }}>{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <EmptyState icon={<Award size={32}/>} title="No grade data yet" />}
              </div>
            </div>
          ) : null}

          {/* Leaderboard + Smart Insights + Recent courses */}
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px,1fr))' }}>
            {/* Leaderboard */}
            <div className="card">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Trophy size={18} style={{ color:'var(--neon-yellow)' }}/> Top Students
              </h3>
              {leaderboard.length === 0 ? (
                <EmptyState icon={<Trophy size={28}/>} title="No leaderboard data yet" />
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem' }}>
                  {leaderboard.slice(0,5).map((s, i) => (
                    <div key={i} className="flex items-center gap-3" style={{
                      padding:'0.65rem 0.9rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)',
                      border: i === 0 ? '1px solid rgba(255,214,10,0.25)' : '1px solid var(--border-color)',
                    }}>
                      <div style={{
                        width:28, height:28, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                        fontSize:'0.75rem', fontWeight:800,
                        background: i===0 ? 'rgba(255,214,10,0.2)' : i===1 ? 'rgba(192,192,192,0.15)' : i===2 ? 'rgba(205,127,50,0.15)' : 'var(--bg-card)',
                        color: i===0 ? '#ffd60a' : i===1 ? '#c0c0c0' : i===2 ? '#cd7f32' : 'var(--text-muted)',
                      }}>
                        {i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`}
                      </div>
                      <div style={{ flex:1 }}>
                        <p className="font-semibold text-sm">{s.name}</p>
                        <p className="text-xs text-muted">{s.hall_ticket || s.department || '—'}</p>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <p className="font-bold text-sm" style={{ color:'var(--neon-yellow)' }}>{s.avg_marks}%</p>
                        {s.attendance_pct && <p className="text-xs text-muted">Att: {s.attendance_pct}%</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Smart Insights */}
            <div className="card" style={{ background:'linear-gradient(135deg, rgba(157,78,221,0.08), rgba(0,212,255,0.06))', border:'1px solid rgba(157,78,221,0.15)' }}>
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Zap size={18} style={{ color:'var(--neon-yellow)' }}/> Smart Insights
              </h3>
              {stats.total_students > 0 && (
                <div className="alert alert-info mb-3"><Activity size={14}/> {stats.total_students} students across {stats.total_courses} courses</div>
              )}
              {subjectPerf.length > 0 && (
                <div className="alert alert-success mb-3"><TrendingUp size={14}/> Top performing: {subjectPerf[0]?.name} ({subjectPerf[0]?.score}%)</div>
              )}
              {leaderboard.length > 0 && leaderboard.some(s => parseFloat(s.attendance_pct) < 75) && (
                <div className="alert alert-warning mb-3"><AlertTriangle size={14}/> {leaderboard.filter(s => parseFloat(s.attendance_pct) < 75).length} students have low attendance (&lt;75%)</div>
              )}
              {pieData.some(d => d.name?.includes('Below') && d.value > 0) && (
                <div className="alert alert-danger mb-3"><Target size={14}/> {pieData.find(d=>d.name?.includes('Below'))?.value || 0} students scoring below 40% need attention</div>
              )}
              {stats.total_students === 0 && <p className="text-sm text-muted">Add students and marks to see insights here.</p>}
            </div>

            {/* Recent Courses */}
            <div className="card">
              <h3 className="font-bold mb-4">Recent Courses</h3>
              {courses.length === 0
                ? <EmptyState icon={<BookOpen size={28}/>} title="No courses yet" />
                : courses.slice(0, 5).map(c => (
                  <div key={c.id} className="flex justify-between items-center" style={{ padding:'0.65rem 0.9rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', marginBottom:'0.5rem' }}>
                    <div>
                      <p className="font-semibold text-sm">{c.course_name}</p>
                      <p className="text-xs text-muted">{c.teacher_name || 'No teacher'}</p>
                    </div>
                    <span className="badge badge-info">{c.student_count || 0} students</span>
                  </div>
                ))
              }
            </div>
          </div>
        </>
      )}

      {/* ═══ ANALYTICS TAB ═══ */}
      {activeTab === 'analytics' && (
        <>
          <div className="grid gap-4 mb-6" style={{ gridTemplateColumns:'1fr 1fr' }}>
            {/* Subject Perf Bar */}
            <div className="card">
              <h3 className="font-bold mb-4 flex items-center gap-2"><BarChart3 size={18} style={{ color:'var(--neon-cyan)' }}/> Subject-wise Performance</h3>
              {subjectPerf.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={subjectPerf.map(s => ({ ...s, score: parseFloat(s.score||0).toFixed(1) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis domain={[0,100]} stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }}
                      formatter={v=>[`${v}%`,'Average']} />
                    <Bar dataKey="score" radius={[6,6,0,0]}>
                      {subjectPerf.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyState icon={<BarChart3 size={32}/>} title="No performance data" />}
            </div>
            {/* Grade Dist Pie */}
            <div className="card">
              <h3 className="font-bold mb-4 flex items-center gap-2"><Award size={18} style={{ color:'var(--neon-yellow)' }}/> Grade Distribution</h3>
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={50} dataKey="value" paddingAngle={3}>
                      {pieData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }} />
                    <Legend iconType="circle" iconSize={8} formatter={v=><span style={{ color:'var(--text-secondary)', fontSize:11 }}>{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <EmptyState icon={<Award size={32}/>} title="No grade data" />}
            </div>
          </div>

          {/* Full Leaderboard */}
          <div className="card" style={{ padding:0, overflow:'hidden' }}>
            <div style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border-color)' }}>
              <h3 className="font-bold flex items-center gap-2"><Trophy size={18} style={{ color:'var(--neon-yellow)' }}/> Full Leaderboard</h3>
            </div>
            {leaderboard.length === 0 ? (
              <EmptyState icon={<Trophy size={40}/>} title="No leaderboard data" subtitle="Add marks to see rankings" />
            ) : (
              <table className="data-table">
                <thead><tr><th>Rank</th><th>Student</th><th>Hall Ticket</th><th>Avg Marks</th><th>Attendance</th><th>Status</th></tr></thead>
                <tbody>
                  {leaderboard.map((s,i) => {
                    const att = parseFloat(s.attendance_pct) || 0;
                    const marks = parseFloat(s.avg_marks) || 0;
                    const isAtRisk = marks < 40 || att < 60;
                    return (
                      <tr key={i}>
                        <td><span style={{ fontSize:'1.1rem' }}>{i===0?'🥇':i===1?'🥈':i===2?'🥉':`#${i+1}`}</span></td>
                        <td className="font-semibold">{s.name}</td>
                        <td><code style={{ color:'var(--neon-purple)', fontSize:'0.8rem' }}>{s.hall_ticket||'—'}</code></td>
                        <td><span className={`badge ${marks>=80?'badge-success':marks>=60?'badge-warning':'badge-danger'}`}>{s.avg_marks}%</span></td>
                        <td>{att > 0 ? <span className={`badge ${att>=75?'badge-success':att>=60?'badge-warning':'badge-danger'}`}>{s.attendance_pct}%</span> : <span className="text-muted text-xs">—</span>}</td>
                        <td>{isAtRisk ? <span className="badge badge-danger">At Risk</span> : <span className="badge badge-success">Good</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* ═══ USERS TAB ═══ */}
      {activeTab === 'users' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="flex justify-between items-center flex-wrap gap-3" style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border-color)' }}>
            <h3 className="font-bold">All Users <span className="text-muted text-sm">({filtered.length})</span></h3>
            <div className="input-icon-wrap" style={{ width: 240 }}>
              <Search size={14} className="input-icon text-muted" />
              <input className="text-input" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)}
                style={{ fontSize:'0.8rem', padding:'0.5rem 0.9rem 0.5rem 2.2rem' }} />
            </div>
          </div>
          <div className="overflow-x-auto">
            {filtered.length === 0
              ? <EmptyState icon={<Users size={40}/>} title="No users found" />
              : (
                <table className="data-table">
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Role</th><th>Detail</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filtered.map(u => (
                      <tr key={u.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="avatar" style={{ width:30, height:30, fontSize:'0.78rem',
                              background: u.role==='Admin'?'rgba(255,45,120,0.15)':u.role==='Teacher'?'rgba(157,78,221,0.15)':'rgba(0,212,255,0.15)',
                              color: u.role==='Admin'?'#ff2d78':u.role==='Teacher'?'#9d4edd':'#00d4ff' }}>
                              {(u.name||'?').charAt(0)}
                            </div>
                            <span className="font-semibold text-sm">{u.name}</span>
                          </div>
                        </td>
                        <td className="text-secondary text-sm">{u.email}</td>
                        <td><span className={`badge ${u.role==='Admin'?'badge-danger':u.role==='Teacher'?'badge-purple':'badge-info'}`}>{u.role}</span></td>
                        <td className="text-sm text-muted">{u.hall_ticket || u.detail || '—'}</td>
                        <td><span className={`badge ${u.status==='Active'?'badge-success':'badge-ghost'}`}>{u.status}</span></td>
                        <td>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id, u.name)}>
                            <Trash2 size={12}/> Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>
        </div>
      )}

      {/* ═══ COURSES TAB ═══ */}
      {activeTab === 'courses' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="flex justify-between items-center" style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border-color)' }}>
            <h3 className="font-bold">Courses <span className="text-muted text-sm">({courses.length})</span></h3>
            <button className="btn btn-primary btn-sm" onClick={() => setModal('course')}><Plus size={14}/> New Course</button>
          </div>
          <div className="overflow-x-auto">
            {courses.length === 0
              ? <EmptyState icon={<BookOpen size={40}/>} title="No courses yet" subtitle="Create your first course above" />
              : (
                <table className="data-table">
                  <thead><tr><th>Course</th><th>Teacher</th><th>Subject</th><th>Enrolled</th></tr></thead>
                  <tbody>
                    {courses.map(c => (
                      <tr key={c.id}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div style={{ padding:'0.4rem', background:'rgba(157,78,221,0.15)', borderRadius:'0.5rem', color:'var(--neon-purple)', flexShrink:0 }}>
                              <BookOpen size={14}/>
                            </div>
                            <span className="font-semibold">{c.course_name}</span>
                          </div>
                        </td>
                        <td className="text-sm">{c.teacher_name || <span className="text-muted">Not assigned</span>}</td>
                        <td className="text-sm text-muted">{c.subject || '—'}</td>
                        <td><span className="badge badge-info">{c.student_count || 0}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            }
          </div>
        </div>
      )}

      {/* ═══ ENROLLMENTS TAB ═══ */}
      {activeTab === 'enrollments' && (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="flex justify-between items-center" style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border-color)' }}>
            <h3 className="font-bold">Enroll Students into Courses</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setModal('enroll')}><Plus size={14}/> Enroll Student</button>
          </div>
          <div style={{ padding:'1.5rem' }}>
            <div className="alert alert-info mb-4">
              <CheckCircle size={16}/> Students only see data for courses they are enrolled in.
            </div>
            <div className="grid gap-3" style={{ gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))' }}>
              {courses.length === 0
                ? <EmptyState icon={<BookOpen size={36}/>} title="No courses yet" subtitle="Create courses first" />
                : courses.map(c => (
                  <div key={c.id} className="card" style={{ padding:'1rem' }}>
                    <div className="flex items-start gap-3 mb-3">
                      <div style={{ padding:'0.5rem', background:'rgba(0,212,255,0.12)', borderRadius:'0.5rem', color:'var(--neon-cyan)', flexShrink:0 }}>
                        <BookOpen size={16}/>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{c.course_name}</h4>
                        <p className="text-xs text-muted">{c.teacher_name || 'No teacher'}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="badge badge-info">{c.student_count || 0} enrolled</span>
                      <button className="btn btn-secondary btn-sm"
                        onClick={() => { setEnrForm(f => ({ ...f, course_id: c.id })); setModal('enroll'); }}>
                        + Enroll
                      </button>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}

      {/* ═══ MODALS ═══ */}
      <Modal isOpen={modal === 'student'} onClose={() => setModal(null)} title="Add New Student">
        <form onSubmit={handleAddStudent} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          {[['name','text','Full Name *'],['email','email','Email *'],['password','password','Password *'],
            ['hall_ticket','text','Hall Ticket'],['department','text','Department'],['year','number','Year'],['phone','text','Phone']
          ].map(([k,t,p]) => (
            <input key={k} className="text-input" type={t} placeholder={p} required={p.includes('*')}
              value={stdForm[k] || ''} onChange={e => setStdForm({ ...stdForm, [k]: e.target.value })} />
          ))}
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'0.5rem' }}>Create Student</button>
        </form>
      </Modal>

      <Modal isOpen={modal === 'teacher'} onClose={() => setModal(null)} title="Add New Teacher">
        <form onSubmit={handleAddTeacher} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          {[['name','text','Full Name *'],['email','email','Email *'],['password','password','Password *'],['subject','text','Subject']].map(([k,t,p]) => (
            <input key={k} className="text-input" type={t} placeholder={p} required={p.includes('*')}
              value={tchForm[k] || ''} onChange={e => setTchForm({ ...tchForm, [k]: e.target.value })} />
          ))}
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'0.5rem' }}>Create Teacher</button>
        </form>
      </Modal>

      <Modal isOpen={modal === 'course'} onClose={() => setModal(null)} title="Add New Course">
        <form onSubmit={handleAddCourse} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          <input className="text-input" placeholder="Course Name *" required value={crsForm.course_name}
            onChange={e => setCrsForm({ ...crsForm, course_name: e.target.value })} />
          <select className="select-input" value={crsForm.teacher_id} onChange={e => setCrsForm({ ...crsForm, teacher_id: e.target.value })}>
            <option value="">— Assign Teacher (optional) —</option>
            {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
          </select>
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'0.5rem' }}>Create Course</button>
        </form>
      </Modal>

      <Modal isOpen={modal === 'enroll'} onClose={() => setModal(null)} title="Enroll Student in Course">
        <form onSubmit={handleEnroll} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          <select className="select-input" value={enrForm.student_id} required onChange={e => setEnrForm({ ...enrForm, student_id: e.target.value })}>
            <option value="">— Select Student —</option>
            {studentsList.map(s => <option key={s.id} value={s.id}>{s.name} ({s.hall_ticket || s.department})</option>)}
          </select>
          <select className="select-input" value={enrForm.course_id} required onChange={e => setEnrForm({ ...enrForm, course_id: e.target.value })}>
            <option value="">— Select Course —</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.course_name}</option>)}
          </select>
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'0.5rem' }}>Enroll Student</button>
        </form>
      </Modal>
    </PageTransition>
  );
}
