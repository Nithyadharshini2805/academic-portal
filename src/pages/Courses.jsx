import { useState } from 'react';
import { BookOpen, Users, Clock, ArrowRight, Award } from 'lucide-react';

const courses = [
  { id: 1, title: 'Advanced Mathematics', instructor: 'Dr. Smith', students: 124, duration: '12 Weeks', progress: 75, average: 'A-', best: true },
  { id: 2, title: 'Quantum Physics', instructor: 'Prof. Johnson', students: 86, duration: '10 Weeks', progress: 40, average: 'B+', best: false },
  { id: 3, title: 'Introduction to Biology', instructor: 'Dr. Allen', students: 200, duration: '8 Weeks', progress: 90, average: 'A', best: false },
  { id: 4, title: 'Organic Chemistry', instructor: 'Dr. Lee', students: 110, duration: '14 Weeks', progress: 25, average: 'C', lowest: true },
  { id: 5, title: 'World History', instructor: 'Prof. Miller', students: 150, duration: '12 Weeks', progress: 60, average: 'B', best: false },
  { id: 6, title: 'Literature & Arts', instructor: 'Dr. Davis', students: 95, duration: '10 Weeks', progress: 85, average: 'A-', best: false },
];

export default function Courses() {
  const [hoveredCard, setHoveredCard] = useState(null);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Course Analytics</h1>
          <p className="page-subtitle">Track course progression and overall performance metrics.</p>
        </div>
        <button className="btn btn-primary">Add New Course</button>
      </div>

      <div className="grid gap-6 animate-slide-up stagger-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {courses.map((course, idx) => (
          <div 
            key={course.id} 
            className="card" 
            style={{ 
              position: 'relative', 
              overflow: 'hidden',
              transform: hoveredCard === course.id ? 'translateY(-8px) scale(1.02)' : 'none',
              zIndex: hoveredCard === course.id ? 10 : 1
            }}
            onMouseEnter={() => setHoveredCard(course.id)}
            onMouseLeave={() => setHoveredCard(null)}
          >
            {course.best && (
              <div style={{ position: 'absolute', top: 0, right: 0, backgroundColor: 'var(--success-color)', color: 'white', padding: '0.25rem 1rem', borderBottomLeftRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                <span className="flex items-center gap-1"><Award size={14} /> Best Performing</span>
              </div>
            )}
            {course.lowest && (
              <div style={{ position: 'absolute', top: 0, right: 0, backgroundColor: 'var(--danger-color)', color: 'white', padding: '0.25rem 1rem', borderBottomLeftRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                Needs Attention
              </div>
            )}
            
            <div className="flex items-center gap-3" style={{ marginBottom: '1rem', marginTop: course.best || course.lowest ? '1rem' : '0' }}>
              <div style={{ backgroundColor: 'var(--primary-light)', padding: '0.75rem', borderRadius: '0.75rem', color: 'var(--primary-color)' }}>
                <BookOpen size={24} />
              </div>
              <div>
                <h3 className="text-lg">{course.title}</h3>
                <p className="text-secondary text-sm">{course.instructor}</p>
              </div>
            </div>

            <div className="flex justify-between text-sm text-secondary" style={{ marginBottom: '1.5rem' }}>
              <span className="flex items-center gap-1"><Users size={16} /> {course.students} Students</span>
              <span className="flex items-center gap-1"><Clock size={16} /> {course.duration}</span>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <div className="flex justify-between text-sm mb-1" style={{ marginBottom: '0.5rem' }}>
                <span className="font-semibold">Course Progress</span>
                <span className="font-bold">{course.progress}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-primary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div 
                  style={{ 
                    height: '100%', 
                    width: `${course.progress}%`, 
                    backgroundColor: course.lowest ? 'var(--danger-color)' : course.best ? 'var(--success-color)' : 'var(--primary-color)',
                    transition: 'width 1s ease-in-out' 
                  }} 
                />
              </div>
            </div>

            <div className="flex justify-between items-center" style={{ 
              marginTop: '1.5rem', 
              paddingTop: '1rem', 
              borderTop: '1px solid var(--border-color)',
              opacity: hoveredCard === course.id ? 1 : 0.8,
              transition: 'opacity 0.3s'
            }}>
              <div>
                <p className="text-xs text-secondary">Avg. Performance</p>
                <p className={`text-lg ${course.lowest ? 'text-danger-color' : 'text-primary-color'}`} style={{ color: course.lowest ? 'var(--danger-color)' : course.best ? 'var(--success-color)' : 'var(--text-primary)' }}>
                  {course.average}
                </p>
              </div>
              
              <button className="btn btn-secondary text-sm" style={{ 
                opacity: hoveredCard === course.id ? 1 : 0, 
                transform: hoveredCard === course.id ? 'translateX(0)' : 'translateX(10px)',
                transition: 'all 0.3s'
              }}>
                View Details <ArrowRight size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
