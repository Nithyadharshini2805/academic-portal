import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageTransition, SkeletonDashboard, StatCard, Modal, EmptyState, ProgressBar, AttBadge, ScoreBadge } from '../components/UiUtils';
import {
  Users, BookOpen, ClipboardList, CheckCircle, Award, Plus,
  Filter, Search, Edit3, Calendar, RefreshCw, TrendingUp, AlertTriangle,
  BarChart3, Download, Mail, Phone, Hash
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import Account from './Account';

const COLORS = ['#9d4edd','#00d4ff','#00ff88','#ffd60a','#ff2d78','#ff6b35'];

export default function TeacherDashboard({ activeTab, setActiveTab }) {
  const [courses,     setCourses]     = useState([]);
  const [students,    setStudents]    = useState([]);
  const [studMarks,   setStudMarks]   = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [gradeSummary,setGradeSummary]= useState([]);
  const [roster,      setRoster]      = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [courseFilter,setCourseFilter]= useState('');

  // Modal states
  const [marksModal,  setMarksModal]  = useState(null);
  const [attendModal, setAttendModal] = useState(null);
  const [assignModal, setAssignModal] = useState(false);

  const [marksForm,   setMarksForm]   = useState({ marks:'', exam_type:'Midterm' });
  const [attendForm,  setAttendForm]  = useState({ date: new Date().toISOString().split('T')[0], status:'Present' });
  const [assignForm,  setAssignForm]  = useState({ course_id:'', title:'', description:'', due_date:'' });

  // Bulk attendance state
  const [bulkCourse,  setBulkCourse]  = useState('');
  const [bulkDate,    setBulkDate]    = useState(new Date().toISOString().split('T')[0]);
  const [bulkStatuses,setBulkStatuses]= useState({});

  const { user } = useAuth();
  const headers  = { 'Authorization': `Bearer ${user.token}`, 'Content-Type': 'application/json' };

  const fetchAll = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/teacher/courses',       { headers }).then(r=>r.json()),
      fetch('/api/teacher/students',      { headers }).then(r=>r.json()),
      fetch('/api/teacher/students-marks', { headers }).then(r=>r.json()),
      fetch('/api/teacher/assignments',   { headers }).then(r=>r.json()),
      fetch('/api/teacher/grade-summary', { headers }).then(r=>r.json()).catch(()=>({})),
      fetch('/api/teacher/student-roster',{ headers }).then(r=>r.json()).catch(()=>({})),
    ]).then(([c,s,sm,a,gs,ro]) => {
      setCourses(c.courses || []);
      setStudents(s.students || []);
      setStudMarks(sm.students || []);
      setAssignments(a.assignments || []);
      setGradeSummary(gs.summary || []);
      setRoster(ro.roster || []);
    }).catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const post = async (url, body, msg) => {
    try {
      const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
      const text = await res.text();
      let data = null;
      if (text) {
        try { data = JSON.parse(text); } catch { data = null; }
      }
      if (res.ok) { toast.success((data && data.message) || msg); return true; }
      toast.error((data && (data.error || data.message)) || 'Error');
      return false;
    } catch {
      toast.error('Connection error'); return false;
    }
  };

  const handleAddMarks = async (e) => {
    e.preventDefault();
    if (await post('/api/teacher/add-marks', { student_id:marksModal.id, course_id:marksModal.course_id, ...marksForm }, 'Marks saved!')) {
      setMarksModal(null); setMarksForm({ marks:'', exam_type:'Midterm' }); fetchAll();
    }
  };

  const handleAttendance = async (e) => {
    e.preventDefault();
    if (await post('/api/teacher/attendance', { student_id:attendModal.id, course_id:attendModal.course_id, ...attendForm }, 'Attendance saved!')) {
      setAttendModal(null); setAttendForm({ date: new Date().toISOString().split('T')[0], status:'Present' });
    }
  };

  const handleAddAssignment = async (e) => {
    e.preventDefault();
    if (await post('/api/teacher/add-assignment', assignForm, 'Assignment created!')) {
      setAssignModal(false); setAssignForm({ course_id:'', title:'', description:'', due_date:'' }); fetchAll();
    }
  };

  // Init bulk statuses when course or students change
  useEffect(() => {
    if (!bulkCourse) return;
    const enrolled = students.filter(s => String(s.course_id) === String(bulkCourse));
    const init = {};
    enrolled.forEach(s => { init[s.id] = 'Present'; });
    setBulkStatuses(init);
  }, [bulkCourse, students]);

  const handleBulkAttendance = async (e) => {
    e.preventDefault();
    const records = Object.entries(bulkStatuses).map(([student_id, status]) => ({
      student_id: Number(student_id), course_id: Number(bulkCourse), date: bulkDate, status
    }));
    if (records.length === 0) { toast.error('No students in this course'); return; }
    let successCount = 0;
    for (const rec of records) {
      const ok = await post('/api/teacher/attendance', rec, '');
      if (ok) successCount++;
    }
    if (successCount > 0) {
      toast.success(`Attendance marked for ${successCount} students!`);
      fetchAll();
    }
  };

  if (loading) return <SkeletonDashboard />;

  // Account tab delegate
  if (activeTab === 'account') return <Account />;

  const filteredStudents = (students.length > 0 ? students : []).filter(s => {
    const matchSearch  = !search || s.name.toLowerCase().includes(search.toLowerCase()) || (s.hall_ticket||'').includes(search);
    const matchCourse  = !courseFilter || String(s.course_id) === courseFilter;
    return matchSearch && matchCourse;
  });

  // Build marks bar chart data
  const marksChartData = courses.map(c => {
    const relevant = studMarks.filter(s => String(s.course_id) === String(c.id) && s.marks != null);
    const avg = relevant.length > 0 ? (relevant.reduce((a,b) => a + parseFloat(b.marks||0), 0) / relevant.length).toFixed(1) : 0;
    return { name: c.course_name.substring(0,12), avg: parseFloat(avg) };
  }).filter(d => d.avg > 0);

  const enrolledInBulkCourse = students.filter(s => String(s.course_id) === String(bulkCourse));

  // Roster filtering
  const filteredRoster = roster.filter(s => {
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || (s.hall_ticket||'').includes(search) || (s.email||'').includes(search);
    const matchCourse = !courseFilter || String(s.course_id) === courseFilter;
    return matchSearch && matchCourse;
  });

  // Risk status helper
  const getRiskStatus = (avg_marks, att_pct) => {
    const m = parseFloat(avg_marks) || 0;
    const a = parseFloat(att_pct) || 0;
    if (m < 40 || a < 60) return { label: 'At Risk', color: 'var(--danger-color)', bg: 'rgba(255,45,120,0.12)' };
    if (m < 60 || a < 75) return { label: 'Average', color: 'var(--warning-color)', bg: 'rgba(255,214,10,0.12)' };
    return { label: 'Good', color: 'var(--success-color)', bg: 'rgba(0,255,136,0.12)' };
  };

  return (
    <PageTransition>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title text-gradient">Teacher Dashboard</h1>
          <p className="page-subtitle">Manage your courses, students, and assignments</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn btn-secondary btn-sm" onClick={fetchAll}><RefreshCw size={14}/> Refresh</button>
          <button className="btn btn-primary btn-sm"   onClick={() => setAssignModal(true)}><Plus size={14}/> New Assignment</button>
        </div>
      </div>

      {/* ═══ OVERVIEW TAB ═══ */}
      {activeTab === 'overview' && (
        <>
          {/* Course Cards */}
          <div className="grid gap-3 mb-6" style={{ gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))' }}>
            {courses.length === 0 ? (
              <div className="card" style={{ gridColumn:'1/-1', textAlign:'center', padding:'3rem' }}>
                <EmptyState icon={<BookOpen size={40}/>} title="No courses assigned" subtitle="Contact admin to assign courses" />
              </div>
            ) : courses.map((c, i) => (
              <motion.div key={c.id} className="card" initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }}>
                <div style={{ padding:'0.6rem', background:COLORS[i%COLORS.length]+'22', color:COLORS[i%COLORS.length],
                  borderRadius:'0.75rem', width:'fit-content', marginBottom:'0.75rem', border:`1px solid ${COLORS[i%COLORS.length]}33` }}>
                  <BookOpen size={18}/>
                </div>
                <h3 className="font-bold text-sm mb-1">{c.course_name}</h3>
                <p className="text-xs text-muted">{c.student_count || 0} students enrolled</p>
                <ProgressBar value={c.student_count||0} max={Math.max(c.student_count||0,10)} color={COLORS[i%COLORS.length]} />
              </motion.div>
            ))}
          </div>

          {/* Stats row */}
          <div className="grid gap-4 mb-6" style={{ gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))' }}>
            <StatCard icon={<Users size={20}/>} label="Total Students" value={students.length} color="var(--neon-cyan)" bg="rgba(0,212,255,0.12)" />
            <StatCard icon={<BookOpen size={20}/>} label="My Courses" value={courses.length} color="var(--neon-purple)" bg="rgba(157,78,221,0.12)" />
            <StatCard icon={<ClipboardList size={20}/>} label="Assignments" value={assignments.length} color="var(--neon-yellow)" bg="rgba(255,214,10,0.12)" />
            <StatCard icon={<Award size={20}/>} label="Marks Submitted" value={studMarks.filter(s=>s.marks!=null).length} color="var(--neon-green)" bg="rgba(0,255,136,0.12)" />
          </div>

          {/* Avg Marks per Class */}
          {marksChartData.length > 0 && (
            <div className="card mb-4">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <TrendingUp size={18} style={{ color:'var(--neon-cyan)' }}/> Class Averages
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={marksChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[0,100]} stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }}
                    formatter={v => [`${v}%`, 'Avg Score']} />
                  <Bar dataKey="avg" radius={[6,6,0,0]}>
                    {marksChartData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}

      {/* ═══ STUDENT ROSTER TAB ═══ */}
      {activeTab === 'roster' && (
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div className="flex justify-between items-center flex-wrap gap-3"
            style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border-color)' }}>
            <h3 className="font-bold">Student Roster <span className="text-muted text-sm">({filteredRoster.length})</span></h3>
            <div className="flex gap-2 flex-wrap">
              <div className="input-icon-wrap" style={{ width:200 }}>
                <Search size={13} className="input-icon text-muted" />
                <input className="text-input" placeholder="Search…" value={search}
                  onChange={e=>setSearch(e.target.value)} style={{ fontSize:'0.8rem', padding:'0.5rem 0.9rem 0.5rem 2.1rem' }} />
              </div>
              <select className="select-input" value={courseFilter} onChange={e=>setCourseFilter(e.target.value)}
                style={{ width:170, fontSize:'0.8rem', padding:'0.5rem 0.8rem' }}>
                <option value="">All Courses</option>
                {courses.map(c=><option key={c.id} value={c.id}>{c.course_name}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            {filteredRoster.length === 0 ? (
              <EmptyState icon={<Users size={40}/>} title="No students found" subtitle="Enroll students in your courses via admin" />
            ) : (
              <table className="data-table">
                <thead><tr><th>Student</th><th>Email</th><th>Hall Ticket</th><th>Course</th><th>Attendance</th><th>Avg Score</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredRoster.map((s,i) => {
                    const attPct = s.attendance_pct != null ? parseFloat(s.attendance_pct) : null;
                    const risk = getRiskStatus(s.avg_marks, attPct);
                    return (
                      <tr key={`${s.id}-${s.course_id}-${i}`}>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="avatar" style={{ width:30, height:30, fontSize:'0.78rem', background:'rgba(0,212,255,0.12)', color:'var(--neon-cyan)' }}>
                              {s.name?.charAt(0)}
                            </div>
                            <div>
                              <span className="font-semibold text-sm">{s.name}</span>
                              <p className="text-xs text-muted">{s.department || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="text-sm text-muted">{s.email}</td>
                        <td><code style={{ color:'var(--neon-purple)', fontSize:'0.8rem' }}>{s.hall_ticket||'—'}</code></td>
                        <td><span className="badge badge-purple">{s.course_name}</span></td>
                        <td>{attPct !== null ? <AttBadge pct={attPct}/> : <span className="text-muted text-xs">No data</span>}</td>
                        <td>{s.avg_marks != null ? <ScoreBadge score={s.avg_marks}/> : <span className="text-muted text-xs">No marks</span>}</td>
                        <td><span className="badge" style={{ background: risk.bg, color: risk.color, border: `1px solid ${risk.color}33` }}>{risk.label}</span></td>
                        <td>
                          <div className="flex gap-1">
                            <button className="btn btn-secondary btn-sm" onClick={() => setMarksModal(s)}><Edit3 size={12}/> Marks</button>
                            <button className="btn btn-secondary btn-sm" style={{ color:'var(--neon-green)' }} onClick={() => setAttendModal(s)}>
                              <CheckCircle size={12}/> Attend
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ═══ ATTENDANCE TAB ═══ */}
      {activeTab === 'attendance' && (
        <div>
          <div className="card mb-4">
            <h3 className="font-bold mb-1 flex items-center gap-2">
              <CheckCircle size={18} style={{ color:'var(--neon-green)' }}/> Bulk Attendance Marking
            </h3>
            <p className="text-sm text-muted mb-4">Mark attendance for your whole class at once</p>
            <div className="grid gap-3 mb-4" style={{ gridTemplateColumns:'1fr 1fr' }}>
              <div className="input-group">
                <label className="input-label">Select Course</label>
                <select className="select-input" value={bulkCourse} onChange={e=>setBulkCourse(e.target.value)}>
                  <option value="">— Choose Course —</option>
                  {courses.map(c=><option key={c.id} value={c.id}>{c.course_name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Date</label>
                <input type="date" className="text-input" value={bulkDate} onChange={e=>setBulkDate(e.target.value)} />
              </div>
            </div>
            {bulkCourse && enrolledInBulkCourse.length > 0 ? (
              <>
                {/* Summary cards */}
                <div className="grid gap-3 mb-4" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
                  <div style={{ padding:'0.75rem 1rem', background:'rgba(0,255,136,0.08)', borderRadius:'var(--radius-md)', textAlign:'center', border:'1px solid rgba(0,255,136,0.15)' }}>
                    <p className="text-2xl font-bold" style={{ color:'var(--success-color)' }}>{Object.values(bulkStatuses).filter(s=>s==='Present').length}</p>
                    <p className="text-xs text-muted">Present ✓</p>
                  </div>
                  <div style={{ padding:'0.75rem 1rem', background:'rgba(255,45,120,0.08)', borderRadius:'var(--radius-md)', textAlign:'center', border:'1px solid rgba(255,45,120,0.15)' }}>
                    <p className="text-2xl font-bold" style={{ color:'var(--danger-color)' }}>{Object.values(bulkStatuses).filter(s=>s==='Absent').length}</p>
                    <p className="text-xs text-muted">Absent ✗</p>
                  </div>
                  <div style={{ padding:'0.75rem 1rem', background:'rgba(255,214,10,0.08)', borderRadius:'var(--radius-md)', textAlign:'center', border:'1px solid rgba(255,214,10,0.15)' }}>
                    <p className="text-2xl font-bold" style={{ color:'var(--warning-color)' }}>0</p>
                    <p className="text-xs text-muted">Late 🕐</p>
                  </div>
                </div>
                <div className="flex justify-between items-center mb-3">
                  <p className="text-sm font-semibold">{enrolledInBulkCourse.length} students</p>
                  <div className="flex gap-2">
                    <button className="btn btn-secondary btn-sm" onClick={() => {
                      const all={}; enrolledInBulkCourse.forEach(s=>{all[s.id]='Present';}); setBulkStatuses(all);
                    }}>All Present</button>
                    <button className="btn btn-secondary btn-sm" style={{ color:'var(--danger-color)' }} onClick={() => {
                      const all={}; enrolledInBulkCourse.forEach(s=>{all[s.id]='Absent';}); setBulkStatuses(all);
                    }}>All Absent</button>
                  </div>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', marginBottom:'1rem' }}>
                  {enrolledInBulkCourse.map(s => (
                    <div key={s.id} className="flex justify-between items-center"
                      style={{ padding:'0.75rem 1rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)' }}>
                      <div className="flex items-center gap-2">
                        <div className="avatar" style={{ width:28, height:28, fontSize:'0.72rem', background:'rgba(0,212,255,0.12)', color:'var(--neon-cyan)' }}>
                          {s.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{s.name}</p>
                          <p className="text-xs text-muted">{s.hall_ticket||s.department}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {['Present','Absent'].map(status => (
                          <button key={status} onClick={() => setBulkStatuses(bs=>({...bs,[s.id]:status}))}
                            className="btn btn-sm"
                            style={{ padding:'0.3rem 0.75rem', fontSize:'0.75rem',
                              background: bulkStatuses[s.id]===status ? (status==='Present'?'rgba(0,255,136,0.2)':'rgba(255,45,120,0.2)') : 'var(--bg-card)',
                              color: bulkStatuses[s.id]===status ? (status==='Present'?'var(--success-color)':'var(--danger-color)') : 'var(--text-muted)',
                              border:`1px solid ${bulkStatuses[s.id]===status ? (status==='Present'?'rgba(0,255,136,0.3)':'rgba(255,45,120,0.3)') : 'var(--border-color)'}`,
                            }}>
                            {status === 'Present' ? '✓' : '✗'} {status}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <button className="btn btn-primary w-full" onClick={handleBulkAttendance}>
                  <CheckCircle size={15}/> Save Attendance for {enrolledInBulkCourse.length} Students
                </button>
              </>
            ) : bulkCourse ? (
              <EmptyState icon={<Users size={36}/>} title="No students enrolled" subtitle="Ask admin to enroll students in this course" />
            ) : (
              <div className="alert alert-info">Select a course to start marking attendance</div>
            )}
          </div>
        </div>
      )}

      {/* ═══ ASSIGNMENTS TAB ═══ */}
      {activeTab === 'assignments' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">Assignments <span className="text-muted text-sm">({assignments.length})</span></h3>
            <button className="btn btn-primary btn-sm" onClick={() => setAssignModal(true)}><Plus size={14}/> New</button>
          </div>
          {assignments.length === 0 ? (
            <div className="card">
              <EmptyState icon={<ClipboardList size={40}/>} title="No assignments yet" subtitle="Click 'New' to create your first assignment" />
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {assignments.map((a,i) => {
                const isOverdue = a.due_date && new Date(a.due_date) < new Date();
                return (
                  <motion.div key={a.id} className="card" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.04 }}>
                    <div className="flex justify-between items-start">
                      <div style={{ flex:1 }}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="badge badge-purple">{a.course_name}</span>
                          {isOverdue && <span className="badge badge-danger">Overdue</span>}
                        </div>
                        <h4 className="font-bold mb-1">{a.title}</h4>
                        {a.description && <p className="text-sm text-muted">{a.description}</p>}
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0, marginLeft:'1rem' }}>
                        <div className="flex items-center gap-1 text-sm" style={{ color: isOverdue ? 'var(--danger-color)' : 'var(--warning-color)', justifyContent:'flex-end' }}>
                          <Calendar size={13}/> {a.due_date ? new Date(a.due_date).toLocaleDateString() : 'No deadline'}
                        </div>
                        <p className="text-xs text-muted mt-1">Added {new Date(a.created_at).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ GRADE SUMMARIES TAB ═══ */}
      {activeTab === 'grades' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold">Grade Summaries</h3>
              <p className="text-xs text-muted mt-1">Per-course grade distribution and statistics</p>
            </div>
          </div>
          {gradeSummary.length === 0 ? (
            <div className="card">
              <EmptyState icon={<BarChart3 size={40}/>} title="No grade data yet" subtitle="Marks will appear here once you submit student scores" />
            </div>
          ) : (
            <div className="grid gap-4" style={{ gridTemplateColumns:'repeat(auto-fill,minmax(360px,1fr))' }}>
              {gradeSummary.map((gs, i) => {
                const pieData = [
                  { name:'A (80-100%)', value: parseInt(gs.grade_a)||0 },
                  { name:'B (60-79%)',  value: parseInt(gs.grade_b)||0 },
                  { name:'C (40-59%)',  value: parseInt(gs.grade_c)||0 },
                  { name:'Fail (<40%)', value: parseInt(gs.grade_fail)||0 },
                ].filter(d=>d.value>0);

                return (
                  <motion.div key={gs.course_id} className="card" initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }}>
                    <div className="flex items-center gap-2 mb-4">
                      <div style={{ padding:'0.5rem', background:COLORS[i%COLORS.length]+'22', color:COLORS[i%COLORS.length], borderRadius:'0.5rem' }}>
                        <BookOpen size={16}/>
                      </div>
                      <div>
                        <h4 className="font-bold text-sm">{gs.course_name}</h4>
                        <p className="text-xs text-muted">{gs.total_students || 0} students graded</p>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div className="grid gap-2 mb-4" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
                      <div style={{ textAlign:'center', padding:'0.5rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)' }}>
                        <p className="text-lg font-bold" style={{ color:'var(--neon-cyan)' }}>{gs.avg_marks || '—'}%</p>
                        <p className="text-xs text-muted">Average</p>
                      </div>
                      <div style={{ textAlign:'center', padding:'0.5rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)' }}>
                        <p className="text-lg font-bold" style={{ color:'var(--neon-green)' }}>{gs.highest || '—'}%</p>
                        <p className="text-xs text-muted">Highest</p>
                      </div>
                      <div style={{ textAlign:'center', padding:'0.5rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)' }}>
                        <p className="text-lg font-bold" style={{ color:'var(--danger-color)' }}>{gs.lowest || '—'}%</p>
                        <p className="text-xs text-muted">Lowest</p>
                      </div>
                    </div>

                    {/* Grade distribution pie */}
                    {pieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                          <Pie data={pieData} cx="50%" cy="50%" outerRadius={60} innerRadius={35} dataKey="value" paddingAngle={3}>
                            {pieData.map((_,j)=><Cell key={j} fill={COLORS[j%COLORS.length]} />)}
                          </Pie>
                          <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }} />
                          <Legend iconType="circle" iconSize={7} formatter={v=><span style={{ color:'var(--text-secondary)', fontSize:10 }}>{v}</span>} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : <p className="text-sm text-muted text-center">No marks data</p>}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ MARKS TAB ═══ */}
      {activeTab === 'marks' && (
        <div className="card" style={{ padding:0, overflow:'hidden' }}>
          <div style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border-color)' }}>
            <h3 className="font-bold">Marks Overview</h3>
            <p className="text-xs text-muted mt-1">Click a student in Student Roster tab to add/update marks</p>
          </div>
          <div className="overflow-x-auto">
            {studMarks.filter(s=>s.marks!=null).length === 0 ? (
              <EmptyState icon={<Award size={40}/>} title="No marks submitted yet" subtitle="Go to Student Roster tab and click 'Marks' to add scores" />
            ) : (
              <table className="data-table">
                <thead><tr><th>Student</th><th>Course</th><th>Exam</th><th>Score</th><th>Attendance</th></tr></thead>
                <tbody>
                  {studMarks.filter(s=>s.marks!=null).map((s,i)=>(
                    <tr key={i}>
                      <td className="font-semibold">{s.name}</td>
                      <td><span className="badge badge-purple">{s.course_name}</span></td>
                      <td><span className="badge badge-ghost">{s.exam_type}</span></td>
                      <td><ScoreBadge score={s.marks} /></td>
                      <td>
                        {s.total_days > 0
                          ? <AttBadge pct={(s.present_days/s.total_days*100).toFixed(0)} />
                          : <span className="text-muted text-xs">No records</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* ═══ MODALS ═══ */}
      <Modal isOpen={!!marksModal} onClose={() => setMarksModal(null)} title={`📝 Add Marks — ${marksModal?.name}`}>
        <form onSubmit={handleAddMarks} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          <p className="text-sm text-muted">Course: <strong style={{ color:'var(--neon-cyan)' }}>{marksModal?.course_name}</strong></p>
          <input className="text-input" type="number" min="0" max="100" step="0.5" placeholder="Marks (0–100) *"
            value={marksForm.marks} onChange={e=>setMarksForm({...marksForm,marks:e.target.value})} required />
          <select className="select-input" value={marksForm.exam_type} onChange={e=>setMarksForm({...marksForm,exam_type:e.target.value})}>
            <option>Midterm</option><option>Final</option><option>Assignment</option><option>Quiz</option>
          </select>
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'0.5rem' }}>Save Marks</button>
        </form>
      </Modal>

      <Modal isOpen={!!attendModal} onClose={() => setAttendModal(null)} title={`✅ Mark Attendance — ${attendModal?.name}`}>
        <form onSubmit={handleAttendance} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          <p className="text-sm text-muted">Course: <strong style={{ color:'var(--neon-cyan)' }}>{attendModal?.course_name}</strong></p>
          <input className="text-input" type="date" value={attendForm.date}
            onChange={e=>setAttendForm({...attendForm,date:e.target.value})} required />
          <div className="flex gap-3">
            {['Present','Absent'].map(s=>(
              <label key={s} style={{
                flex:1, display:'flex', alignItems:'center', justifyContent:'center',
                padding:'0.75rem', borderRadius:'var(--radius-md)', cursor:'pointer',
                border:`2px solid ${attendForm.status===s ? (s==='Present'?'var(--success-color)':'var(--danger-color)') : 'var(--border-color)'}`,
                background: attendForm.status===s ? (s==='Present'?'rgba(0,255,136,0.12)':'rgba(255,45,120,0.12)') : 'var(--bg-elevated)',
                color: attendForm.status===s ? (s==='Present'?'var(--success-color)':'var(--danger-color)') : 'var(--text-secondary)',
                fontWeight:700, transition:'all 0.2s',
              }}>
                <input type="radio" style={{ display:'none' }} value={s} checked={attendForm.status===s}
                  onChange={()=>setAttendForm({...attendForm,status:s})} />
                {s==='Present'?'✓':'✗'} {s}
              </label>
            ))}
          </div>
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'0.5rem' }}>Save Attendance</button>
        </form>
      </Modal>

      <Modal isOpen={assignModal} onClose={() => setAssignModal(false)} title="📋 Create Assignment">
        <form onSubmit={handleAddAssignment} style={{ display:'flex', flexDirection:'column', gap:'0.85rem' }}>
          <select className="select-input" value={assignForm.course_id} required
            onChange={e=>setAssignForm({...assignForm,course_id:e.target.value})}>
            <option value="">— Select Course —</option>
            {courses.map(c=><option key={c.id} value={c.id}>{c.course_name}</option>)}
          </select>
          <input className="text-input" placeholder="Assignment Title *" required value={assignForm.title}
            onChange={e=>setAssignForm({...assignForm,title:e.target.value})} />
          <textarea className="text-input" placeholder="Description (optional)" rows={3}
            value={assignForm.description} onChange={e=>setAssignForm({...assignForm,description:e.target.value})}
            style={{ resize:'vertical' }} />
          <div className="input-group">
            <label className="input-label">Due Date</label>
            <input className="text-input" type="date" value={assignForm.due_date}
              onChange={e=>setAssignForm({...assignForm,due_date:e.target.value})} />
          </div>
          <button type="submit" className="btn btn-primary w-full" style={{ marginTop:'0.5rem' }}>Create Assignment</button>
        </form>
      </Modal>
    </PageTransition>
  );
}
