import { useState } from 'react';
import { Download, Filter, FileText, BarChart2, CheckCircle } from 'lucide-react';

export default function Reports() {
  const [reportType, setReportType] = useState('Student Performance');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleDownload = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1500);
  };

  return (
    <div className="animate-fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Generate Reports</h1>
          <p className="page-subtitle">Export and analyze comprehensive academic data.</p>
        </div>
      </div>

      <div className="grid gap-6 animate-slide-up stagger-1" style={{ gridTemplateColumns: 'minmax(300px, 1fr) 2fr', flex: 1 }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 className="text-xl">Report Configuration</h3>
          
          <div className="flex-col gap-2">
            <label className="text-sm font-semibold">Report Type</label>
            <select 
              className="select-input w-full"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
            >
              <option>Student Performance</option>
              <option>Course Analytics</option>
              <option>Attendance Summary</option>
            </select>
          </div>

          <div className="flex-col gap-2">
            <label className="text-sm font-semibold">Date Range</label>
            <select className="select-input w-full">
              <option>This Quarter</option>
              <option>Last Quarter</option>
              <option>This Year</option>
              <option>Custom Date Range</option>
            </select>
          </div>

          <div className="flex-col gap-2">
            <label className="text-sm font-semibold">Additional Filters</label>
            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              <button className="badge badge-primary" style={{ border: 'none', cursor: 'pointer' }}>Dept: Science</button>
              <button className="badge badge-secondary" style={{ border: '1px solid var(--border-color)', backgroundColor: 'transparent', cursor: 'pointer' }}>Year: 2026</button>
              <button className="badge badge-secondary" style={{ border: '1px solid var(--border-color)', backgroundColor: 'transparent', cursor: 'pointer' }}>+ Add Filter</button>
            </div>
          </div>

          <button 
            className={`btn btn-primary w-full mt-auto ${isGenerating ? 'opacity-75' : ''}`}
            onClick={handleDownload}
            disabled={isGenerating}
            style={{ 
              marginTop: 'auto',
              justifyContent: 'center',
              backgroundColor: showSuccess ? 'var(--success-color)' : 'var(--primary-color)' 
            }}
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">Generating...</span>
            ) : showSuccess ? (
              <span className="flex items-center gap-2 animate-fade-in"><CheckCircle size={18} /> Ready!</span>
            ) : (
              <span className="flex items-center gap-2"><Download size={18} /> Generate & Download</span>
            )}
          </button>
        </div>

        <div className="card flex-col gap-6" style={{ backgroundColor: 'var(--bg-primary)' }}>
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xl">Live Preview <span className="text-secondary text-sm font-normal ml-2">({reportType})</span></h3>
             <button className="btn btn-secondary text-sm"><Filter size={14} /> Preview Options</button>
          </div>
          
          <div className="card flex-col justify-center items-center" style={{ flex: 1, backgroundColor: 'var(--bg-secondary)', borderStyle: 'dashed' }}>
            <div style={{ backgroundColor: 'var(--primary-light)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem', color: 'var(--primary-color)' }}>
              <FileText size={32} />
            </div>
            <h4 className="text-lg">Preview Generating Sync...</h4>
            <p className="text-secondary text-sm mt-2 text-center" style={{ maxWidth: '400px' }}>
              The preview will automatically update based on your selected configuraton on the left panel.
            </p>
          </div>

          <div className="card animate-slide-up stagger-2" style={{ borderLeft: '4px solid var(--primary-color)' }}>
             <div className="flex items-center gap-2 mb-2" style={{ marginBottom: '0.5rem' }}>
                <BarChart2 size={20} className="text-primary-color" />
                <h4 className="text-lg">Auto-Generated Insight</h4>
             </div>
             <p className="text-secondary">
               Based on the <span className="font-semibold text-primary">{reportType}</span> filters, students with 80%+ attendance perform <b>25% better</b> on average.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
