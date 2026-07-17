import React, { useState } from 'react';
import { LayoutDashboard, Users, HeartPulse, Calendar, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import Dashboard from './components/Dashboard';
import PatientList from './components/PatientList';
import DoctorList from './components/DoctorList';
import AppointmentList from './components/AppointmentList';

const API_BASE = 'http://localhost:5005/api';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toasts, setToasts] = useState([]);

  // Toast notifier helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    
    // Automatically dismiss toast after 3.5 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard apiBase={API_BASE} showToast={showToast} />;
      case 'patients':
        return <PatientList apiBase={API_BASE} showToast={showToast} />;
      case 'doctors':
        return <DoctorList apiBase={API_BASE} showToast={showToast} />;
      case 'appointments':
        return <AppointmentList apiBase={API_BASE} showToast={showToast} />;
      default:
        return <Dashboard apiBase={API_BASE} showToast={showToast} />;
    }
  };

  const getToastIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />;
      case 'warning':
        return <AlertTriangle size={18} style={{ color: 'var(--warning)' }} />;
      case 'danger':
        return <AlertCircle size={18} style={{ color: 'var(--danger)' }} />;
      default:
        return <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />;
    }
  };

  const getToastBorderColor = (type) => {
    switch (type) {
      case 'success': return 'var(--success)';
      case 'warning': return 'var(--warning)';
      case 'danger': return 'var(--danger)';
      default: return 'var(--accent)';
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="nav-logo">
          <HeartPulse className="nav-logo-icon" size={28} />
          <span className="nav-logo-text">AetherCare</span>
        </div>

        <nav style={{ flex: 1 }}>
          <ul className="nav-list">
            <li>
              <button 
                onClick={() => setActiveTab('dashboard')} 
                className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
              >
                <LayoutDashboard className="nav-icon" />
                Dashboard
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('patients')} 
                className={`nav-item ${activeTab === 'patients' ? 'active' : ''}`}
                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
              >
                <Users className="nav-icon" />
                Patients
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('doctors')} 
                className={`nav-item ${activeTab === 'doctors' ? 'active' : ''}`}
                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
              >
                <HeartPulse className="nav-icon" />
                Doctors
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('appointments')} 
                className={`nav-item ${activeTab === 'appointments' ? 'active' : ''}`}
                style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left' }}
              >
                <Calendar className="nav-icon" />
                Appointments
              </button>
            </li>
          </ul>
        </nav>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>
          HMS Portal v1.0.0
        </div>
      </aside>

      {/* Main Panel Content */}
      <main className="main-content">
        {renderActiveView()}
      </main>

      {/* Toast Alert Notifications Stack */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div 
            key={toast.id} 
            className="toast" 
            style={{ borderLeftColor: getToastBorderColor(toast.type) }}
          >
            {getToastIcon(toast.type)}
            <span style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
              {toast.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
