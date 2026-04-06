import { useState, useEffect } from 'react';
import { Bell, Moon, Sun, Lock, User, Save, Check } from 'lucide-react';

export default function Settings() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.body.setAttribute('data-theme', 'dark');
    } else {
      document.body.removeAttribute('data-theme');
    }
  }, [darkMode]);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 800);
  };

  const ToggleSwitch = ({ checked, onChange }) => (
    <div 
      style={{ 
        width: '44px', height: '24px', backgroundColor: checked ? 'var(--primary-color)' : 'var(--border-color)',
        borderRadius: '12px', cursor: 'pointer', position: 'relative', transition: 'background-color 0.3s'
      }}
      onClick={onChange}
    >
      <div style={{
        width: '20px', height: '20px', backgroundColor: 'white', borderRadius: '50%',
        position: 'absolute', top: '2px', left: checked ? '22px' : '2px', transition: 'left 0.3s',
        boxShadow: 'var(--shadow-sm)'
      }} />
    </div>
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your account and portal preferences.</p>
        </div>
      </div>

      <div className="grid gap-6 animate-slide-up stagger-1">
        
        {/* Profile Settings */}
        <div className="card">
          <div className="flex items-center gap-3 mb-6" style={{ marginBottom: '2rem' }}>
            <div style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary-color)', padding: '0.75rem', borderRadius: '0.75rem' }}>
              <User size={24} />
            </div>
            <h3 className="text-xl">Profile Details</h3>
          </div>
          
          <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="flex-col gap-2">
              <label className="text-sm font-semibold">First Name</label>
              <input type="text" className="text-input" defaultValue="Admin" />
            </div>
            <div className="flex-col gap-2">
              <label className="text-sm font-semibold">Last Name</label>
              <input type="text" className="text-input" defaultValue="User" />
            </div>
            <div className="flex-col gap-2" style={{ gridColumn: '1 / -1' }}>
              <label className="text-sm font-semibold">Email</label>
              <input type="email" className="text-input" defaultValue="admin@edulytix.edu" />
            </div>
          </div>
        </div>

        {/* Preferences Settings */}
        <div className="card">
           <div className="flex items-center gap-3 mb-6" style={{ marginBottom: '2rem' }}>
            <div style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning-color)', padding: '0.75rem', borderRadius: '0.75rem' }}>
              <Bell size={24} />
            </div>
            <h3 className="text-xl">Preferences</h3>
          </div>

          <div className="flex justify-between items-center" style={{ paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
            <div>
              <h4 className="font-semibold">Push Notifications</h4>
              <p className="text-secondary text-sm">Receive alerts for important student updates.</p>
            </div>
            <ToggleSwitch checked={notifications} onChange={() => setNotifications(!notifications)} />
          </div>

          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-semibold flex items-center gap-2">
                Dark Mode {darkMode ? <Moon size={16} /> : <Sun size={16} />}
              </h4>
              <p className="text-secondary text-sm">Switch between light and dark themes.</p>
            </div>
            <ToggleSwitch checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
          </div>
        </div>

        <div className="flex justify-end gap-4" style={{ marginTop: '1rem' }}>
          <button className="btn btn-secondary">Cancel</button>
          <button 
            className="btn btn-primary"
            onClick={handleSave}
            style={{ minWidth: '120px', justifyContent: 'center', transition: 'all 0.3s' }}
          >
            {isSaving ? (
              <span className="flex items-center gap-2"><Check size={18} /> Saved</span>
            ) : (
               <span className="flex items-center gap-2"><Save size={18} /> Save Changes</span>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
