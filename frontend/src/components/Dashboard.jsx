import React, { useState, useEffect } from 'react';
import { Users, HeartPulse, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

const Dashboard = ({ apiBase, showToast }) => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeDoctors: 0,
    pendingAppointments: 0,
    completedAppointments: 0
  });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch all data
        const [patientsRes, doctorsRes, appointmentsRes] = await Promise.all([
          fetch(`${apiBase}/patients`).then(res => res.json()),
          fetch(`${apiBase}/doctors`).then(res => res.json()),
          fetch(`${apiBase}/appointments`).then(res => res.json())
        ]);

        const activeDocs = doctorsRes.filter(doc => doc.available).length;
        const pendingApps = appointmentsRes.filter(app => app.status === 'scheduled').length;
        const completedApps = appointmentsRes.filter(app => app.status === 'completed').length;

        setStats({
          totalPatients: patientsRes.length,
          activeDoctors: activeDocs,
          pendingAppointments: pendingApps,
          completedAppointments: completedApps
        });

        // Set recent appointments (first 5)
        setRecentAppointments(appointmentsRes.slice(0, 5));
        
        // Set doctor overview (first 4)
        setDoctorsList(doctorsRes.slice(0, 4));
      } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
        showToast('Failed to load dashboard metrics', 'danger');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [apiBase]);

  if (loading) {
    return (
      <div className="fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ color: 'var(--accent)', fontSize: '1.25rem', fontWeight: 600 }}>Loading Dashboard Intelligence...</div>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Live hospital activity metrics and operational data.</p>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="dashboard-stats">
        <div className="glass-panel stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Patients</span>
            <span className="stat-value">{stats.totalPatients}</span>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.15)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <span className="stat-label">Active Doctors</span>
            <span className="stat-value">{stats.activeDoctors}</span>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(6, 182, 212, 0.15)', color: 'var(--accent)' }}>
            <HeartPulse size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <span className="stat-label">Pending Bookings</span>
            <span className="stat-value">{stats.pendingAppointments}</span>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.15)', color: 'var(--warning)' }}>
            <Calendar size={24} />
          </div>
        </div>

        <div className="glass-panel stat-card">
          <div className="stat-info">
            <span className="stat-label">Completed Visits</span>
            <span className="stat-value">{stats.completedAppointments}</span>
          </div>
          <div className="stat-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--success)' }}>
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      {/* Main panels */}
      <div className="recent-activity">
        {/* Recent Appointments */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Calendar size={20} style={{ color: 'var(--accent)' }} />
            Recent Bookings
          </h3>
          {recentAppointments.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <AlertCircle size={36} style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.5 }} />
              No appointments scheduled yet.
            </div>
          ) : (
            <div className="table-container" style={{ margin: 0 }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date / Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAppointments.map((app) => (
                    <tr key={app._id}>
                      <td style={{ fontWeight: 500 }}>{app.patientId?.name || 'Deleted Patient'}</td>
                      <td>{app.doctorId?.name || 'Deleted Doctor'}</td>
                      <td style={{ fontSize: '0.875rem' }}>
                        {new Date(app.date).toLocaleDateString()} at {app.time}
                      </td>
                      <td>
                        <span className={`badge ${app.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Doctor Status Directory */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HeartPulse size={20} style={{ color: 'var(--secondary)' }} />
            Doctors Status
          </h3>
          {doctorsList.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No doctors registered.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {doctorsList.map((doc) => (
                <div key={doc._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{doc.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{doc.specialisation}</div>
                  </div>
                  <span className={`badge ${doc.available ? 'badge-success' : 'badge-danger'}`}>
                    {doc.available ? 'Available' : 'Busy'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
