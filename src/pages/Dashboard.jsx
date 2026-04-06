import { useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, BookOpen, Target, Activity, TrendingUp, AlertTriangle } from 'lucide-react';

const KPIData = [
  { title: 'Average Score', value: '86.4%', trend: '+2.1%', icon: <Target size={24} />, color: 'var(--primary-color)', light: 'var(--primary-light)' },
  { title: 'Attendance', value: '94.2%', trend: '+1.5%', icon: <Users size={24} />, color: 'var(--success-color)', light: 'var(--success-light)' },
  { title: 'Completion Rate', value: '78.5%', trend: '+5.4%', icon: <BookOpen size={24} />, color: 'var(--warning-color)', light: 'var(--warning-light)' },
  { title: 'Active Students', value: '1,245', trend: '+12', icon: <Activity size={24} />, color: 'var(--danger-color)', light: 'var(--danger-light)' },
];

const subjectData = [
  { name: 'Math', score: 82 },
  { name: 'Physics', score: 76 },
  { name: 'Chemistry', score: 88 },
  { name: 'Biology', score: 91 },
  { name: 'English', score: 85 },
];

const progressData = [
  { month: 'Jan', score: 72 },
  { month: 'Feb', score: 75 },
  { month: 'Mar', score: 78 },
  { month: 'Apr', score: 82 },
  { month: 'May', score: 85 },
  { month: 'Jun', score: 88 },
];

const gradeData = [
  { name: 'A Grade', value: 400 },
  { name: 'B Grade', value: 300 },
  { name: 'C Grade', value: 200 },
  { name: 'D Grade', value: 100 },
];
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function Dashboard() {
  const [activeDrilldown, setActiveDrilldown] = useState(null);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Good Morning, Admin</h1>
          <p className="page-subtitle">Here's what's happening today in your institution.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid stagger-1 animate-slide-up" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {KPIData.map((kpi, index) => (
          <div key={index} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="flex justify-between items-center">
              <div style={{ backgroundColor: kpi.light, color: kpi.color, padding: '0.75rem', borderRadius: '1rem' }}>
                {kpi.icon}
              </div>
              <span className="badge badge-success" style={{ backgroundColor: 'var(--success-light)' }}>
                {kpi.trend}
              </span>
            </div>
            <div>
              <p className="text-secondary text-sm">{kpi.title}</p>
              <h2 className="text-3xl">{kpi.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 stagger-2 animate-slide-up" style={{ gridTemplateColumns: '2fr 1fr', marginBottom: '2rem' }}>
        {/* Main Chart */}
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
            <h3 className="text-xl">Progress Over Time</h3>
            <select className="select-input">
              <option>This Year</option>
              <option>Last 6 Months</option>
            </select>
          </div>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)'}} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: 'var(--shadow-lg)' }}
                  cursor={{ stroke: 'var(--primary-light)', strokeWidth: 2 }}
                />
                <Line type="monotone" dataKey="score" stroke="var(--primary-color)" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Smart Insights Panel */}
        <div className="card flex-col gap-4 flex" style={{ background: 'linear-gradient(180deg, var(--bg-secondary) 0%, var(--primary-light) 100%)' }}>
          <h3 className="text-xl flex items-center gap-2">
            <TrendingUp size={20} className="text-primary-color" />
            Smart Insights
          </h3>
          
          <div className="card animate-slide-up stagger-3" style={{ background: 'var(--bg-secondary)', padding: '1rem' }}>
            <div className="flex items-center gap-2" style={{ marginBottom: '0.5rem' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--success-color)' }}></div>
              <p className="text-sm font-bold">Positive Growth</p>
            </div>
            <p className="text-secondary text-sm">Overall performance increased by <b>10%</b> this week compared to last week.</p>
          </div>

          <div className="card animate-slide-up stagger-4" style={{ background: 'var(--bg-secondary)', padding: '1rem' }}>
            <div className="flex items-center gap-2" style={{ marginBottom: '0.5rem' }}>
              <AlertTriangle size={16} className="text-warning-color" />
              <p className="text-sm font-bold">Attention Required</p>
            </div>
            <p className="text-secondary text-sm"><b>3 students</b> in Physics 101 need immediate attention due to consecutive low scores.</p>
            <button className="btn btn-secondary text-xs" style={{ marginTop: '0.5rem', width: '100%' }}>View Students</button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 stagger-3 animate-slide-up" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {/* Bar Chart */}
        <div className="card">
          <h3 className="text-xl" style={{ marginBottom: '1.5rem' }}>Subject Performance</h3>
          <div style={{ height: '250px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectData} onClick={(data) => setActiveDrilldown(data?.activeLabel)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: 'var(--text-secondary)'}} />
                <Tooltip cursor={{fill: 'var(--primary-light)', opacity: 0.4}} contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                <Bar dataKey="score" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {activeDrilldown && <p className="text-sm text-center text-primary-color" style={{marginTop: '1rem'}}>Viewing drilldown for {activeDrilldown}...</p>}
        </div>

        {/* Pie Chart */}
        <div className="card">
          <h3 className="text-xl" style={{ marginBottom: '1.5rem' }}>Grade Distribution</h3>
          <div style={{ height: '250px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={gradeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {gradeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: 'var(--shadow-lg)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
