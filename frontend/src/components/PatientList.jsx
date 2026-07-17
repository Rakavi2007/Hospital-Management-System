import React, { useState, useEffect } from 'react';
import { Search, UserPlus, Edit3, Trash2, FilterX, AlertTriangle } from 'lucide-react';
import PatientForm from './PatientForm';

const PatientList = ({ apiBase, showToast }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState('');
  
  // Modals state
  const [formOpen, setFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [patientToDelete, setPatientToDelete] = useState(null);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      let queryParams = [];
      if (searchTerm) queryParams.push(`name=${encodeURIComponent(searchTerm)}`);
      if (bloodGroupFilter) queryParams.push(`bloodGroup=${encodeURIComponent(bloodGroupFilter)}`);
      
      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const res = await fetch(`${apiBase}/patients${queryString}`);
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.message || 'Error fetching patients');
      setPatients(data);
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on search or filter change
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchPatients();
    }, 300); // 300ms debounce for typing search

    return () => clearTimeout(delayDebounce);
  }, [searchTerm, bloodGroupFilter]);

  const handleEditClick = (patient) => {
    setEditingPatient(patient);
    setFormOpen(true);
  };

  const handleAddClick = () => {
    setEditingPatient(null);
    setFormOpen(true);
  };

  const handleDeleteClick = (patient) => {
    setPatientToDelete(patient);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!patientToDelete) return;
    try {
      const res = await fetch(`${apiBase}/patients/${patientToDelete._id}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Failed to delete patient');
      
      showToast('Patient record deleted successfully', 'success');
      fetchPatients(); // Reload list
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    } finally {
      setDeleteConfirmOpen(false);
      setPatientToDelete(null);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setBloodGroupFilter('');
  };

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>Patients Directory</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage patient registry cards, profiles, and logs.</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddClick}>
          <UserPlus size={18} />
          Register Patient
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Search patients by name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.75rem' }}
          />
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ width: '200px' }}>
          <select 
            className="form-control" 
            value={bloodGroupFilter}
            onChange={(e) => setBloodGroupFilter(e.target.value)}
          >
            <option value="">All Blood Groups</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
          </select>
        </div>

        {(searchTerm || bloodGroupFilter) && (
          <button className="btn btn-secondary" onClick={clearFilters} style={{ padding: '0.75rem' }}>
            <FilterX size={18} />
          </button>
        )}
      </div>

      {/* Patients Table */}
      <div className="glass-panel" style={{ padding: '1rem' }}>
        {loading && patients.length === 0 ? (
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent)' }}>
            Retrieving clinical registry...
          </div>
        ) : patients.length === 0 ? (
          <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No patient records match the specified filters.
          </div>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Patient Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Phone Number</th>
                  <th>Blood Group</th>
                  <th>Address</th>
                  <th>Registered</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((pat) => (
                  <tr key={pat._id}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{pat.name}</td>
                    <td>{pat.age} yrs</td>
                    <td>
                      <span className={`badge ${pat.gender === 'Male' ? 'badge-success' : pat.gender === 'Female' ? 'badge-warning' : 'badge-danger'}`} style={{ opacity: 0.85 }}>
                        {pat.gender}
                      </span>
                    </td>
                    <td>{pat.phone}</td>
                    <td>
                      {pat.bloodGroup ? (
                        <span style={{ background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 600 }}>
                          {pat.bloodGroup}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>
                      )}
                    </td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {pat.address || <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>—</span>}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {new Date(pat.registeredDate).toLocaleDateString()}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button 
                          className="btn btn-secondary btn-icon-only" 
                          onClick={() => handleEditClick(pat)}
                          title="Edit Patient"
                        >
                          <Edit3 size={15} style={{ color: 'var(--accent)' }} />
                        </button>
                        <button 
                          className="btn btn-danger btn-icon-only" 
                          onClick={() => handleDeleteClick(pat)}
                          title="Delete Patient"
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

      {/* Patient Add/Edit Form Modal */}
      {formOpen && (
        <PatientForm 
          apiBase={apiBase} 
          showToast={showToast} 
          patient={editingPatient}
          onClose={() => setFormOpen(false)}
          onSave={fetchPatients}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel fade-in" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <AlertTriangle size={48} style={{ color: 'var(--danger)', margin: '0 auto 1.5rem', filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.4))' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Remove Patient Record?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: '1.4' }}>
              Are you sure you want to delete <strong>{patientToDelete?.name}</strong>? This operation will also remove all scheduled appointments for this patient and cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirmOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientList;
