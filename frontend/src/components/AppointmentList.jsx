import React, { useState, useEffect } from 'react';
import { Calendar, User, ClipboardList, CheckCircle2, Trash2, FilterX, AlertCircle, AlertTriangle } from 'lucide-react';
import AppointmentForm from './AppointmentForm';

const AppointmentList = ({ apiBase, showToast }) => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Available lists for filters
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  
  // Query Filters state
  const [patientFilter, setPatientFilter] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');

  // Modals state
  const [formOpen, setFormOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [appToDelete, setAppToDelete] = useState(null);

  const fetchFiltersInfo = async () => {
    try {
      const [patRes, docRes] = await Promise.all([
        fetch(`${apiBase}/patients`).then(res => res.json()),
        fetch(`${apiBase}/doctors`).then(res => res.json())
      ]);
      setPatients(patRes);
      setDoctors(docRes);
    } catch (error) {
      console.error('Error fetching filter options:', error);
    }
  };

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      let queryParams = [];
      if (patientFilter) queryParams.push(`patientId=${patientFilter}`);
      if (doctorFilter) queryParams.push(`doctorId=${doctorFilter}`);

      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const res = await fetch(`${apiBase}/appointments${queryString}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Error fetching appointments');
      setAppointments(data);
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchFiltersInfo();
  }, [apiBase]);

  // Run on filter changes
  useEffect(() => {
    fetchAppointments();
  }, [patientFilter, doctorFilter]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const res = await fetch(`${apiBase}/appointments/${appId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Failed to update appointment status');
      
      showToast(`Appointment status updated to ${newStatus}`, 'success');
      fetchAppointments();
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    }
  };

  const handleDeleteClick = (app) => {
    setAppToDelete(app);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!appToDelete) return;
    try {
      const res = await fetch(`${apiBase}/appointments/${appToDelete._id}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Failed to cancel appointment');
      
      showToast('Appointment cancelled successfully', 'success');
      fetchAppointments();
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    } finally {
      setDeleteConfirmOpen(false);
      setAppToDelete(null);
    }
  };

  const clearFilters = () => {
    setPatientFilter('');
    setDoctorFilter('');
  };

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>Consultations Scheduler</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Track consultation times, status flags, and patient reasons.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setFormOpen(true)}>
          <Calendar size={18} />
          Book Appointment
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ width: '220px' }}>
          <select 
            className="form-control" 
            value={patientFilter}
            onChange={(e) => setPatientFilter(e.target.value)}
          >
            <option value="">Filter by Patient</option>
            {patients.map(p => (
              <option key={p._id} value={p._id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div style={{ width: '220px' }}>
          <select 
            className="form-control" 
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
          >
            <option value="">Filter by Doctor</option>
            {doctors.map(d => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
        </div>

        {(patientFilter || doctorFilter) && (
          <button className="btn btn-secondary" onClick={clearFilters} style={{ padding: '0.75rem' }}>
            <FilterX size={18} />
          </button>
        )}
      </div>

      {/* Appointment Table List */}
      <div className="glass-panel" style={{ padding: '1rem' }}>
        {loading && appointments.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent)' }}>
            Retrieving appointment records...
          </div>
        ) : appointments.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <AlertCircle size={36} style={{ margin: '0 auto 0.75rem', display: 'block', opacity: 0.5 }} />
            No appointments found matching current filters.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Assigned Doctor</th>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{app.patientId?.name || <span style={{ color: 'var(--text-muted)' }}>Deleted Patient</span>}</div>
                      {app.patientId?.phone && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{app.patientId.phone}</div>}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{app.doctorId?.name || <span style={{ color: 'var(--text-muted)' }}>Deleted Doctor</span>}</div>
                      {app.doctorId?.specialisation && <div style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>{app.doctorId.specialisation}</div>}
                    </td>
                    <td style={{ fontWeight: 500 }}>
                      {new Date(app.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{app.time}</td>
                    <td style={{ maxWidth: '220px', fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {app.reason || <span style={{ color: 'var(--text-muted)' }}>None specified</span>}
                    </td>
                    <td>
                      <span className={`badge ${app.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                        {app.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        {app.status === 'scheduled' && (
                          <button
                            className="btn btn-secondary btn-icon-only"
                            style={{ border: '1px solid rgba(16, 185, 129, 0.3)' }}
                            onClick={() => handleStatusChange(app._id, 'completed')}
                            title="Mark Completed"
                          >
                            <CheckCircle2 size={15} style={{ color: 'var(--success)' }} />
                          </button>
                        )}
                        <button
                          className="btn btn-danger btn-icon-only"
                          onClick={() => handleDeleteClick(app)}
                          title="Cancel/Delete Booking"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Appointment Form Modal */}
      {formOpen && (
        <AppointmentForm
          apiBase={apiBase}
          showToast={showToast}
          onClose={() => setFormOpen(false)}
          onSave={() => {
            fetchAppointments();
            fetchFiltersInfo(); // update list filters since appointments change
          }}
        />
      )}

      {/* Cancel Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel fade-in" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <AlertTriangle size={48} style={{ color: 'var(--danger)', margin: '0 auto 1.5rem', filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.4))' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Cancel Appointment?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: '1.4' }}>
              Are you sure you want to cancel the appointment for <strong>{appToDelete?.patientId?.name || 'this patient'}</strong> with <strong>{appToDelete?.doctorId?.name || 'this doctor'}</strong>?
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirmOpen(false)}>
                Go Back
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Cancel Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentList;
