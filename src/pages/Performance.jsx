import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { UserPlus, Filter, Sparkles } from 'lucide-react';

const studentData = [
  { test: 'Test 1', studentA: 65, studentB: 78, studentC: 55 },
  { test: 'Test 2', studentA: 68, studentB: 80, studentC: 58 },
  { test: 'Test 3', studentA: 75, studentB: 79, studentC: 62 },
  { test: 'Test 4', studentA: 82, studentB: 85, studentC: 60 },
  { test: 'Test 5', studentA: 88, studentB: 84, studentC: 65 },
];

export default function Performance() {
  const [activeStudents, setActiveStudents] = useState(['studentA', 'studentB']);

  const toggleStudent = (student) => {
    if (activeStudents.includes(student)) {
      setActiveStudents(activeStudents.filter(s => s !== student));
    } else {
      setActiveStudents([...activeStudents, student]);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Performance Analytics</h1>
          <p className="page-subtitle">Deep dive into individual and group academic metrics.</p>
        </div>
      </div>

      <div className="card stagger-1 animate-slide-up" style={{ marginBottom: '2rem' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div className="flex gap-4">
            <select className="select-input">
              <option>All Subjects</option>
              <option>Mathematics</option>
              <option>Physics</option>
            </select>
            <select className="select-input">
              <option>Last 3 Months</option>
              <option>Last 6 Months</option>
              <option>This Year</option>
            </select>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-secondary">Compare:</span>
            {['studentA', 'studentB', 'studentC'].map((s, i) => (
              <button 
                key={s} 
                className={`badge ${activeStudents.includes(s) ? 'badge-primary' : ''}`}
                style={{ 
                  cursor: 'pointer', border: '1px solid var(--border-color)', 
                  backgroundColor: activeStudents.includes(s) ? 'var(--primary-color)' : 'transparent',
                  color: activeStudents.includes(s) ? 'white' : 'var(--text-primary)'
                }}
                onClick={() => toggleStudent(s)}
              >
                {s === 'studentA' ? 'Emily R.' : s === 'studentB' ? 'Michael T.' : 'Sarah J.'}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: '400px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={studentData}>
              <defs>
                <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                 <linearGradient id="colorC" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
              <XAxis dataKey="test" axisLine={false} tickLine={false} dy={10} tick={{fill: 'var(--text-secondary)'}} />
              <YAxis axisLine={false} tickLine={false} dx={-10} tick={{fill: 'var(--text-secondary)'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: 'var(--shadow-lg)' }}
              />
              {activeStudents.includes('studentA') && (
                <Area type="monotone" dataKey="studentA" stroke="#3b82f6" fillOpacity={1} fill="url(#colorA)" strokeWidth={3} />
              )}
              {activeStudents.includes('studentB') && (
                <Area type="monotone" dataKey="studentB" stroke="#10b981" fillOpacity={1} fill="url(#colorB)" strokeWidth={3} />
              )}
               {activeStudents.includes('studentC') && (
                <Area type="monotone" dataKey="studentC" stroke="#f59e0b" fillOpacity={1} fill="url(#colorC)" strokeWidth={3} />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 stagger-2 animate-slide-up" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        
        <div className="card" style={{ borderLeft: '4px solid var(--warning-color)' }}>
          <div className="flex items-center gap-2 mb-2" style={{ marginBottom: '1rem' }}>
            <Sparkles size={20} className="text-warning-color" />
            <h3 className="text-lg">AI Performance Suggestion</h3>
          </div>
          <p className="text-secondary mb-4" style={{ marginBottom: '1.5rem', lineHeight: '1.5' }}>
            <strong>Sarah J.</strong> is struggling with Mathematics, particularly in integration topics. Her performance has dropped 15% in the last 2 periods.
          </p>
          <div className="flex gap-2">
            <button className="btn btn-secondary text-sm">Recommend Practice Tests</button>
            <button className="btn btn-primary text-sm">Schedule Session</button>
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid var(--success-color)' }}>
          <div className="flex items-center gap-2 mb-2" style={{ marginBottom: '1rem' }}>
            <Sparkles size={20} className="text-success-color" />
            <h3 className="text-lg">AI Performance Suggestion</h3>
          </div>
          <p className="text-secondary mb-4" style={{ marginBottom: '1.5rem', lineHeight: '1.5' }}>
            <strong>Emily R.</strong> showed a remarkable 20% improvement in continuous assessments. She is ready for advanced level assignments.
          </p>
          <div className="flex gap-2">
            <button className="btn btn-secondary text-sm">Assign Advanced Material</button>
          </div>
        </div>

      </div>
    </div>
  );
}
