import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const DoctorForm = ({ apiBase, showToast, doctor, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    specialisation: '',
    qualification: '',
    phone: '',
    email: '',
    experience: '',
    available: true
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (doctor) {
      setFormData({
        name: doctor.name || '',
        specialisation: doctor.specialisation || '',
        qualification: doctor.qualification || '',
        phone: doctor.phone || '',
        email: doctor.email || '',
        experience: doctor.experience !== undefined ? doctor.experience : '',
        available: doctor.available !== undefined ? doctor.available : true
      });
    } else {
      setFormData({
        name: '',
        specialisation: '',
        qualification: '',
        phone: '',
        email: '',
        experience: '',
        available: true
      });
    }
  }, [doctor]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic Validation
    if (!formData.name.trim()) return showToast('Doctor name is required', 'warning');
    if (!formData.specialisation.trim()) return showToast('Specialisation area is required', 'warning');
    if (!formData.qualification.trim()) return showToast('Medical qualification is required', 'warning');
    if (!formData.phone.trim()) return showToast('Contact phone number is required', 'warning');
    if (!formData.email.trim()) return showToast('Contact email address is required', 'warning');

    setSubmitting(true);
    try {
      const url = doctor
        ? `${apiBase}/doctors/${doctor._id}`
        : `${apiBase}/doctors`;

      const method = doctor ? 'PUT' : 'POST';

      const bodyData = {
        ...formData,
        experience: formData.experience ? Number(formData.experience) : undefined
      };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyData)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Error saving doctor credentials');
      }

      showToast(
        doctor ? 'Doctor credentials updated successfully' : 'Doctor registered successfully',
        'success'
      );

      onSave();
      onClose();
    } catch (error) {
      console.error('Submit error:', error);
      showToast(error.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel fade-in">
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
          {doctor ? 'Edit Doctor Profile' : 'Onboard New Doctor'}
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="e.g. Dr. Jane Smith"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Specialisation *</label>
              <input
                type="text"
                name="specialisation"
                className="form-control"
                placeholder="e.g. Cardiology"
                value={formData.specialisation}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Qualification *</label>
              <input
                type="text"
                name="qualification"
                className="form-control"
                placeholder="e.g. MBBS, MD"
                value={formData.qualification}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="e.g. janesmith@hms.com"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={!!doctor} // email is unique and usually unchanged after registration
              />
            </div>

            <div className="form-group">
              <label className="form-label">Experience (Years)</label>
              <input
                type="number"
                name="experience"
                className="form-control"
                placeholder="e.g. 10"
                value={formData.experience}
                onChange={handleChange}
                min="0"
                max="80"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number *</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              placeholder="e.g. +1234567890"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1.5rem', marginBottom: '1.5rem' }}>
            <input
              type="checkbox"
              name="available"
              id="available-check"
              className="form-control"
              checked={formData.available}
              onChange={handleChange}
              style={{ width: 'auto', cursor: 'pointer' }}
            />
            <label htmlFor="available-check" style={{ color: 'var(--text-primary)', fontWeight: 500, cursor: 'pointer', userSelect: 'none' }}>
              Available for Consultations / Active Status
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorForm;
