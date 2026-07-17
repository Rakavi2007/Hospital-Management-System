import React, { useState, useEffect } from 'react';
import { Stethoscope, Plus, Edit2, Trash2, Mail, Phone, Award, Clock, FilterX, AlertTriangle } from 'lucide-react';
import DoctorForm from './DoctorForm';

const DoctorList = ({ apiBase, showToast }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specialisationFilter, setSpecialisationFilter] = useState('');
  const [nameSearch, setNameSearch] = useState('');

  // Modals state
  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [doctorToDelete, setDoctorToDelete] = useState(null);

  // Extract unique specialisations for filtering dropdown
  const [specialisations, setSpecialisations] = useState([]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      let queryParams = [];
      if (specialisationFilter) {
        queryParams.push(`specialisation=${encodeURIComponent(specialisationFilter)}`);
      }
      if (nameSearch) {
        queryParams.push(`name=${encodeURIComponent(nameSearch)}`);
      }

      const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
      const res = await fetch(`${apiBase}/doctors${queryString}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Error fetching doctors');
      
      setDoctors(data);

      // Extract unique list of specialisations only if we are doing a general fetch
      if (!specialisationFilter && !nameSearch) {
        const specs = [...new Set(data.map(doc => doc.specialisation))].sort();
        setSpecialisations(specs);
      }
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchDoctors();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [specialisationFilter, nameSearch]);

  const handleEditClick = (doctor) => {
    setEditingDoctor(doctor);
    setFormOpen(true);
  };

  const handleAddClick = () => {
    setEditingDoctor(null);
    setFormOpen(true);
  };

  const handleDeleteClick = (doctor) => {
    setDoctorToDelete(doctor);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!doctorToDelete) return;
    try {
      const res = await fetch(`${apiBase}/doctors/${doctorToDelete._id}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'Failed to delete doctor profile');

      showToast('Doctor profile deleted successfully', 'success');
      fetchDoctors();
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    } finally {
      setDeleteConfirmOpen(false);
      setDoctorToDelete(null);
    }
  };

  const clearFilters = () => {
    setNameSearch('');
    setSpecialisationFilter('');
  };

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <div>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.25rem' }}>Doctors Directory</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage medical staff, credentials, and consulting rosters.</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddClick}>
          <Plus size={18} />
          Register Doctor
        </button>
      </div>

      {/* Filters Bar */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search doctors by name..."
            value={nameSearch}
            onChange={(e) => setNameSearch(e.target.value)}
            style={{ paddingLeft: '2.75rem' }}
          />
          <Stethoscope size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        </div>

        <div style={{ width: '220px' }}>
          <select
            className="form-control"
            value={specialisationFilter}
            onChange={(e) => setSpecialisationFilter(e.target.value)}
          >
            <option value="">All Specialisations</option>
            {specialisations.map((spec, index) => (
              <option key={index} value={spec}>{spec}</option>
            ))}
          </select>
        </div>

        {(nameSearch || specialisationFilter) && (
          <button className="btn btn-secondary" onClick={clearFilters} style={{ padding: '0.75rem' }}>
            <FilterX size={18} />
          </button>
        )}
      </div>

      {/* Doctors Cards Grid */}
      {loading && doctors.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent)' }}>
          Retrieving medical staff registry...
        </div>
      ) : doctors.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
          No doctor profiles found matching current search parameters.
        </div>
      ) : (
        <div className="cards-grid">
          {doctors.map((doc) => (
            <div key={doc._id} className="glass-panel doctor-card fade-in">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="doctor-avatar">
                  <Stethoscope size={24} />
                </div>
                <span className={`badge ${doc.available ? 'badge-success' : 'badge-danger'}`}>
                  {doc.available ? 'Available' : 'Busy'}
                </span>
              </div>

              <div>
                <h3 className="doctor-info-title">{doc.name}</h3>
                <div style={{ color: 'var(--accent)', fontWeight: 600, fontSize: '0.9rem', marginTop: '0.2rem' }}>
                  {doc.specialisation}
                </div>
              </div>

              <div className="doctor-meta">
                <div className="doctor-meta-item">
                  <Award size={14} style={{ color: 'var(--secondary)' }} />
                  <span>{doc.qualification}</span>
                </div>
                {doc.experience !== undefined && (
                  <div className="doctor-meta-item">
                    <Clock size={14} style={{ color: 'var(--secondary)' }} />
                    <span>{doc.experience} Years Experience</span>
                  </div>
                )}
                <div className="doctor-meta-item" style={{ marginTop: '0.5rem' }}>
                  <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                  <span>{doc.phone}</span>
                </div>
                <div className="doctor-meta-item">
                  <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                  <span style={{ wordBreak: 'break-all' }}>{doc.email}</span>
                </div>
              </div>

              <div className="doctor-actions">
                <button
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                  onClick={() => handleEditClick(doc)}
                >
                  <Edit2 size={14} />
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  style={{ padding: '0.5rem' }}
                  onClick={() => handleDeleteClick(doc)}
                  title="Remove Profile"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Doctor Add/Edit Form Modal */}
      {formOpen && (
        <DoctorForm
          apiBase={apiBase}
          showToast={showToast}
          doctor={editingDoctor}
          onClose={() => setFormOpen(false)}
          onSave={fetchDoctors}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel fade-in" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <AlertTriangle size={48} style={{ color: 'var(--danger)', margin: '0 auto 1.5rem', filter: 'drop-shadow(0 0 10px rgba(239,68,68,0.4))' }} />
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem' }}>Remove Doctor Profile?</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem', lineHeight: '1.4' }}>
              Are you sure you want to delete <strong>{doctorToDelete?.name}</strong>? This operation will remove all consultations and scheduled appointments associated with this doctor, and cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirmOpen(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Delete Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorList;
