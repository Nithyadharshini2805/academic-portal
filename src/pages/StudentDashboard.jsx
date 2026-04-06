import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PageTransition, SkeletonDashboard, StatCard, EmptyState, ProgressBar, AttBadge, ScoreBadge } from '../components/UiUtils';
import {
  BookOpen, Award, CheckCircle, ClipboardList, Calendar, FileText,
  TrendingUp, Clock, AlertTriangle, BarChart3, Download
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, PieChart, Pie, Legend
} from 'recharts';
import Account from './Account';
import Notifications from './Notifications';

const COLORS = ['#9d4edd','#00d4ff','#00ff88','#ffd60a','#ff2d78','#ff6b35'];

export default function StudentDashboard({ activeTab }) {
  const [profile,     setProfile]     = useState(null);
  const [courses,     setCourses]     = useState([]);
  const [marks,       setMarks]       = useState([]);
  const [attendance,  setAttendance]  = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading,     setLoading]     = useState(true);

  const { user } = useAuth();
  const headers = { 'Authorization': `Bearer ${user.token}`, 'Content-Type': 'application/json' };

  const fetchAll = useCallback(async () => {
    setLoading(true);

    const safeFetchJSON = async (url) => {
      try {
        const res = await fetch(url, { headers });
        if (!res.ok) return {};
        return await res.json();
      } catch {
        return {};
      }
    };

    try {
      const [p, c, m, at, as] = await Promise.all([
        safeFetchJSON('/api/student/profile'),
        safeFetchJSON('/api/student/courses'),
        safeFetchJSON('/api/student/marks'),
        safeFetchJSON('/api/student/attendance'),
        safeFetchJSON('/api/student/assignments'),
      ]);
      setProfile(p.student || null);
      setCourses(c.courses || []);
      setMarks(m.marks || []);
      setAttendance(at.attendance || []);
      setAssignments(as.assignments || []);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [user.token]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  if (loading) return <SkeletonDashboard />;
  if (activeTab === 'account') return <Account />;
  if (activeTab === 'notifications') return <Notifications />;

  // Computed data
  const avgMarks = marks.length > 0 ? (marks.reduce((s,m) => s + parseFloat(m.marks||0), 0) / marks.length).toFixed(1) : 0;
  const avgAtt = attendance.length > 0
    ? (attendance.reduce((s,a) => {
        const pct = a.attendance_pct ?? a.percentage ?? 0;
        return s + parseFloat(pct || 0);
      }, 0) / attendance.length).toFixed(1) : 0;
  const upcomingAssignments = assignments.filter(a => a.due_date && new Date(a.due_date) >= new Date());
  const overdueAssignments = assignments.filter(a => a.due_date && new Date(a.due_date) < new Date());

  // Chart: Course-wise avg marks
  const courseMarks = {};
  marks.forEach(m => {
    if (!courseMarks[m.course_name]) courseMarks[m.course_name] = { total: 0, count: 0 };
    courseMarks[m.course_name].total += parseFloat(m.marks || 0);
    courseMarks[m.course_name].count++;
  });
  const marksChart = Object.keys(courseMarks).map(name => ({
    name: name.length > 14 ? name.substring(0, 14) + '…' : name,
    avg: (courseMarks[name].total / courseMarks[name].count).toFixed(1)
  }));

  // AI Prediction
  const getPrediction = () => {
    const avg = parseFloat(avgMarks);
    if (avg >= 85) return { label: 'Excellent', desc: 'Predicted to achieve A grade', color: '#00ff88', icon: '🏆' };
    if (avg >= 70) return { label: 'Good', desc: 'Predict to achieve B+ grade', color: '#00d4ff', icon: '📈' };
    if (avg >= 50) return { label: 'Average', desc: 'Room for improvement', color: '#ffd60a', icon: '📊' };
    return { label: 'Needs Attention', desc: 'Consider seeking tutoring support', color: '#ff2d78', icon: '⚠️' };
  };
  const prediction = getPrediction();

  return (
    <PageTransition>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title text-gradient">
            Hello, {profile?.name || user.name}! 👋
          </h1>
          <p className="page-subtitle">{profile?.department || 'Student'} • {profile?.hall_ticket || ''}</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchAll}>
          <TrendingUp size={14}/> Refresh
        </button>
      </div>

      {/* ═══ OVERVIEW TAB ═══ */}
      {activeTab === 'overview' && (
        <>
          {/* Stat Cards */}
          <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
            <StatCard icon={<BookOpen size={20}/>}     label="Enrolled Courses" value={courses.length}            color="#00d4ff"  bg="rgba(0,212,255,0.12)" />
            <StatCard icon={<Award size={20}/>}        label="Avg Score"        value={`${avgMarks}%`}            color="#9d4edd"  bg="rgba(157,78,221,0.12)" />
            <StatCard icon={<CheckCircle size={20}/>}  label="Attendance"       value={`${avgAtt}%`}              color={parseFloat(avgAtt)>=75?"#00ff88":"#ff2d78"} bg={parseFloat(avgAtt)>=75?"rgba(0,255,136,0.12)":"rgba(255,45,120,0.12)"} />
            <StatCard icon={<ClipboardList size={20}/>}label="Assignments"      value={assignments.length}        color="#ffd60a"  bg="rgba(255,214,10,0.12)" />
          </div>

          <div className="grid gap-4 mb-6" style={{ gridTemplateColumns: '2fr 1fr' }}>
            {/* Performance Chart */}
            <div className="card">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <BarChart3 size={18} style={{ color:'var(--neon-cyan)' }}/> My Performance
              </h3>
              {marksChart.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={marksChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis domain={[0,100]} stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }}
                      formatter={v => [`${v}%`, 'Score']} />
                    <Bar dataKey="avg" radius={[6,6,0,0]}>
                      {marksChart.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyState icon={<BarChart3 size={36}/>} title="No marks data yet" subtitle="Your scores will appear here after teachers grade your work" />}
            </div>

            {/* AI Prediction */}
            <div className="card" style={{
              background: `linear-gradient(135deg, ${prediction.color}11, ${prediction.color}08)`,
              border: `1px solid ${prediction.color}22`,
            }}>
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <TrendingUp size={18} style={{ color: prediction.color }}/> AI Prediction
              </h3>
              <div style={{ textAlign:'center', padding:'1rem 0' }}>
                <p style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>{prediction.icon}</p>
                <p className="text-2xl font-bold" style={{ color: prediction.color }}>{prediction.label}</p>
                <p className="text-sm text-muted mt-2">{prediction.desc}</p>
                <div style={{ marginTop:'1rem' }}>
                  <ProgressBar value={parseFloat(avgMarks)} max={100} color={prediction.color} size="progress-lg" />
                  <p className="text-xs text-muted mt-2">Overall Score: {avgMarks}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Assignments & alerts */}
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
            <div className="card">
              <h3 className="font-bold mb-3 flex items-center gap-2"><Clock size={16} style={{ color:'var(--neon-yellow)' }}/> Upcoming</h3>
              {upcomingAssignments.length === 0
                ? <p className="text-sm text-muted">No upcoming assignments 🎉</p>
                : upcomingAssignments.slice(0,4).map((a,i) => (
                  <div key={i} style={{ padding:'0.6rem 0.8rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', marginBottom:'0.5rem', borderLeft:'3px solid var(--neon-yellow)' }}>
                    <p className="font-semibold text-sm">{a.title}</p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="badge badge-purple">{a.course_name}</span>
                      <span className="text-xs text-muted flex items-center gap-1"><Calendar size={10}/> {new Date(a.due_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              }
            </div>
            {overdueAssignments.length > 0 && (
              <div className="card" style={{ border:'1px solid rgba(255,45,120,0.2)' }}>
                <h3 className="font-bold mb-3 flex items-center gap-2"><AlertTriangle size={16} style={{ color:'var(--danger-color)' }}/> Overdue</h3>
                {overdueAssignments.map((a,i) => (
                  <div key={i} style={{ padding:'0.6rem 0.8rem', background:'rgba(255,45,120,0.06)', borderRadius:'var(--radius-md)', marginBottom:'0.5rem', borderLeft:'3px solid var(--danger-color)' }}>
                    <p className="font-semibold text-sm">{a.title}</p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="badge badge-purple">{a.course_name}</span>
                      <span className="badge badge-danger">{new Date(a.due_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ═══ MY COURSES TAB ═══ */}
      {activeTab === 'courses' && (
        <div>
          <h3 className="font-bold mb-4">My Courses <span className="text-muted text-sm">({courses.length})</span></h3>
          {courses.length === 0 ? (
            <div className="card">
              <EmptyState icon={<BookOpen size={48}/>} title="No courses available" subtitle="You're not enrolled in any courses yet. Contact admin." />
            </div>
          ) : (
            <div className="grid gap-4" style={{ gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))' }}>
              {courses.map((c, i) => {
                const att = attendance.find(a => String(a.course_id) === String(c.course_id || c.id));
                const attPct = att ? (att.attendance_pct ?? att.percentage ?? 0) : null;
                const cMarks = marks.filter(m => m.course_name === c.course_name);
                const cAvg = cMarks.length > 0 ? (cMarks.reduce((s,m)=>s+parseFloat(m.marks||0),0)/cMarks.length).toFixed(1) : null;
                return (
                  <motion.div key={c.course_id||c.id} className="card" initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.06 }}>
                    <div className="flex items-start gap-3 mb-3">
                      <div style={{ padding:'0.6rem', background:COLORS[i%COLORS.length]+'22', color:COLORS[i%COLORS.length], borderRadius:'0.75rem', border:`1px solid ${COLORS[i%COLORS.length]}33` }}>
                        <BookOpen size={20}/>
                      </div>
                      <div style={{ flex:1 }}>
                        <h4 className="font-bold">{c.course_name}</h4>
                        <p className="text-sm text-muted">Teacher: {c.teacher_name || '—'}</p>
                      </div>
                    </div>
                    <div className="grid gap-2" style={{ gridTemplateColumns:'1fr 1fr' }}>
                      <div style={{ padding:'0.5rem 0.7rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', textAlign:'center' }}>
                        <p className="text-xs text-muted">Avg Score</p>
                        {cAvg ? <ScoreBadge score={cAvg}/> : <p className="text-xs text-muted">—</p>}
                      </div>
                      <div style={{ padding:'0.5rem 0.7rem', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', textAlign:'center' }}>
                        <p className="text-xs text-muted">Attendance</p>
                        {att ? <AttBadge pct={attPct}/> : <p className="text-xs text-muted">—</p>}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ MY MARKS TAB ═══ */}
      {activeTab === 'marks' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">My Marks <span className="text-muted text-sm">({marks.length})</span></h3>
            {marksChart.length > 0 && <span className="badge badge-purple">Overall Avg: {avgMarks}%</span>}
          </div>
          {marks.length === 0 ? (
            <div className="card"><EmptyState icon={<Award size={48}/>} title="No marks yet" subtitle="Your marks will appear here once teachers grade your work" /></div>
          ) : (
            <>
              {/* Bar chart */}
              {marksChart.length > 0 && (
                <div className="card mb-4">
                  <h4 className="font-bold mb-3 text-sm">Course-wise Performance</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={marksChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis domain={[0,100]} stroke="var(--text-muted)" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ background:'var(--bg-elevated)', border:'1px solid var(--border-color)', borderRadius:'8px', color:'var(--text-primary)' }} formatter={v => [`${v}%`,'Score']} />
                      <Bar dataKey="avg" radius={[6,6,0,0]}>
                        {marksChart.map((_,i) => <Cell key={i} fill={COLORS[i%COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
              {/* Marks table */}
              <div className="card" style={{ padding:0, overflow:'hidden' }}>
                <table className="data-table">
                  <thead><tr><th>Course</th><th>Exam Type</th><th>Score</th><th>Date</th></tr></thead>
                  <tbody>
                    {marks.map((m,i) => (
                      <tr key={i}>
                        <td className="font-semibold">{m.course_name}</td>
                        <td><span className="badge badge-ghost">{m.exam_type}</span></td>
                        <td><ScoreBadge score={m.marks} /></td>
                        <td className="text-xs text-muted">{m.created_at ? new Date(m.created_at).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* ═══ ATTENDANCE TAB ═══ */}
      {activeTab === 'attendance' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold">Attendance <span className="text-muted text-sm">({attendance.length} courses)</span></h3>
            {attendance.length > 0 && <span className={`badge ${parseFloat(avgAtt)>=75?'badge-success':parseFloat(avgAtt)>=60?'badge-warning':'badge-danger'}`}>Overall: {avgAtt}%</span>}
          </div>
          {attendance.length === 0 ? (
            <div className="card"><EmptyState icon={<CheckCircle size={48}/>} title="No attendance data" subtitle="Your attendance will appear here once teachers start marking" /></div>
          ) : (
            <div className="grid gap-4" style={{ gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))' }}>
              {attendance.map((a, i) => {
                const pct = parseFloat(a.attendance_pct) || 0;
                const isLow = pct < 75;
                return (
                  <motion.div key={i} className="card" initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }}
                    style={{ borderLeft: `3px solid ${isLow ? 'var(--danger-color)' : 'var(--success-color)'}` }}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-bold text-sm">{a.course_name}</h4>
                        <p className="text-xs text-muted">{a.present_days}/{a.total_days} days present</p>
                      </div>
                      <AttBadge pct={pct} />
                    </div>
                    <ProgressBar value={pct} max={100} color={isLow ? 'var(--danger-color)' : 'var(--success-color)'} size="progress-lg" />
                    {isLow && (
                      <div className="flex items-center gap-1 mt-2 text-xs" style={{ color:'var(--danger-color)' }}>
                        <AlertTriangle size={12}/> Below 75% minimum threshold
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ ASSIGNMENTS TAB ═══ */}
      {activeTab === 'assignments' && (
        <div>
          <h3 className="font-bold mb-4">My Assignments <span className="text-muted text-sm">({assignments.length})</span></h3>
          {assignments.length === 0 ? (
            <div className="card"><EmptyState icon={<ClipboardList size={48}/>} title="No assignments yet" subtitle="Your teachers will post assignments here" /></div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
              {assignments.map((a, i) => {
                const isOverdue = a.due_date && new Date(a.due_date) < new Date();
                const daysLeft = a.due_date ? Math.ceil((new Date(a.due_date) - new Date()) / (1000*60*60*24)) : null;
                return (
                  <motion.div key={a.id || i} className="card" initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.04 }}
                    style={{ borderLeft: `3px solid ${isOverdue ? 'var(--danger-color)' : 'var(--neon-purple)'}` }}>
                    <div className="flex justify-between items-start">
                      <div style={{ flex:1 }}>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="badge badge-purple">{a.course_name}</span>
                          {isOverdue && <span className="badge badge-danger">Overdue</span>}
                          {!isOverdue && daysLeft !== null && daysLeft <= 3 && <span className="badge badge-warning">Due soon</span>}
                        </div>
                        <h4 className="font-bold mb-1">{a.title}</h4>
                        {a.description && <p className="text-sm text-muted">{a.description}</p>}
                      </div>
                      <div style={{ textAlign:'right', flexShrink:0, marginLeft:'1rem' }}>
                        <div className="flex items-center gap-1 text-sm justify-end"
                          style={{ color: isOverdue ? 'var(--danger-color)' : daysLeft <= 3 ? 'var(--warning-color)' : 'var(--text-muted)' }}>
                          <Calendar size={13}/>
                          {a.due_date ? new Date(a.due_date).toLocaleDateString() : 'No deadline'}
                        </div>
                        {daysLeft !== null && !isOverdue && (
                          <p className="text-xs mt-1" style={{ color:'var(--neon-cyan)' }}>
                            {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </PageTransition>
  );
}
