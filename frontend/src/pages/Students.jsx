import { useState } from 'react';
import { Search, Filter, MoreVertical, X } from 'lucide-react';

const initialStudents = [
  { id: 'STU001', name: 'Emily Robinson', score: 92, attendance: 98, status: 'Good' },
  { id: 'STU002', name: 'Michael Taylor', score: 76, attendance: 85, status: 'Average' },
  { id: 'STU003', name: 'Sarah Jenkins', score: 45, attendance: 60, status: 'At Risk' },
  { id: 'STU004', name: 'James Anderson', score: 88, attendance: 95, status: 'Good' },
  { id: 'STU005', name: 'William Patel', score: 82, attendance: 90, status: 'Good' },
  { id: 'STU006', name: 'Olivia Garcia', score: 65, attendance: 75, status: 'Average' },
  { id: 'STU007', name: 'Daniel Lee', score: 55, attendance: 65, status: 'At Risk' },
];

export default function Students() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const filteredStudents = initialStudents.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Good': return <span className="badge badge-success">Good</span>;
      case 'Average': return <span className="badge badge-warning">Average</span>;
      case 'At Risk': return <span className="badge badge-danger">At Risk</span>;
      default: return null;
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', gap: '2rem', height: '100%' }}>
      <div style={{ flex: 1 }}>
        <div className="page-header">
          <div>
            <h1 className="page-title">Students Directory</h1>
            <p className="page-subtitle">Track and analyze individual student metrics.</p>
          </div>
        </div>

        <div className="card animate-slide-up stagger-1">
          <div className="flex justify-between items-center mb-6" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div className="flex items-center gap-2" style={{ background: 'var(--bg-primary)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-full)', width: '300px' }}>
              <Search size={18} className="text-secondary" />
              <input 
                type="text" 
                placeholder="Search students..." 
                style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', color: 'var(--text-primary)' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="btn btn-secondary"><Filter size={18} /> Filters</button>
          </div>

          <div className="grid gap-4" style={{ display: 'flex', flexDirection: 'column' }}>
            {filteredStudents.map((student) => (
              <div 
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr 1fr auto',
                  alignItems: 'center',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: selectedStudent?.id === student.id ? 'var(--primary-light)' : 'var(--bg-primary)',
                  cursor: 'pointer',
                  border: '1px solid transparent',
                  borderColor: selectedStudent?.id === student.id ? 'var(--primary-color)' : 'transparent',
                  transition: 'background-color 0.2s, transform 0.2s',
                  transform: 'translateY(0)'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <div className="flex items-center gap-3">
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {student.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 600 }}>{student.name}</h4>
                    <p className="text-xs text-secondary">{student.id}</p>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-xs text-secondary mb-1">Score</p>
                  <p style={{ fontWeight: 600 }}>{student.score}%</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-secondary mb-1">Attendance</p>
                  <p style={{ fontWeight: 600 }}>{student.attendance}%</p>
                </div>
                <div>{getStatusBadge(student.status)}</div>
                <button className="btn btn-secondary" style={{ padding: '0.25rem' }}><MoreVertical size={16} /></button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Side Panel for Analytics */}
      <div 
        className="card" 
        style={{ 
          width: selectedStudent ? '350px' : '0px', 
          opacity: selectedStudent ? 1 : 0, 
          overflow: 'hidden', 
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          padding: selectedStudent ? '1.5rem' : '0',
          border: selectedStudent ? undefined : 'none',
          boxShadow: selectedStudent ? undefined : 'none',
          display: 'flex',
          flexDirection: 'column',
          alignSelf: 'flex-start',
          position: 'sticky',
          top: '2rem'
        }}
      >
        {selectedStudent && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div className="flex justify-between items-center mb-6" style={{ marginBottom: '2rem' }}>
              <h3 className="text-xl">Student Overview</h3>
              <button 
                className="btn btn-secondary" 
                style={{ padding: '0.25rem', borderRadius: '50%' }}
                onClick={() => setSelectedStudent(null)}
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="flex flex-col items-center mb-6" style={{ marginBottom: '2rem' }}>
               <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                  {selectedStudent.name.split(' ').map(n => n[0]).join('')}
              </div>
              <h2 className="text-2xl">{selectedStudent.name}</h2>
              <p className="text-secondary">{selectedStudent.id}</p>
              <div style={{ marginTop: '1rem' }}>
                {getStatusBadge(selectedStudent.status)}
              </div>
            </div>

            <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '2rem' }}>
              <div style={{ backgroundColor: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                <p className="text-xs text-secondary mb-1">Overall Score</p>
                <p className="text-xl">{selectedStudent.score}%</p>
              </div>
              <div style={{ backgroundColor: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                <p className="text-xs text-secondary mb-1">Attendance</p>
                <p className="text-xl">{selectedStudent.attendance}%</p>
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h4 className="font-semibold mb-2" style={{ marginBottom: '1rem' }}>AI Insight</h4>
              <div style={{ 
                backgroundColor: selectedStudent.status === 'At Risk' ? 'var(--danger-light)' : selectedStudent.status === 'Good' ? 'var(--success-light)' : 'var(--warning-light)',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                color: selectedStudent.status === 'At Risk' ? 'var(--danger-color)' : selectedStudent.status === 'Good' ? 'var(--success-color)' : 'var(--warning-color)'
              }}>
                {selectedStudent.status === 'At Risk' 
                  ? "Student is at risk of failing. Recommend scheduling a 1-on-1 counseling session. Low attendance is a major factor." 
                  : selectedStudent.status === 'Good'
                  ? "Excellent performance. Student is consistently engaged and submitting assignments early."
                  : "Average performance. Could improve score by participating more in weekly quizzes."}
              </div>
            </div>

            <button className="btn btn-primary w-full mt-auto">View Full Report</button>
          </div>
        )}
      </div>
    </div>
  );
}
