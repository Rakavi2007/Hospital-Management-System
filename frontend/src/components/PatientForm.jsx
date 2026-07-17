import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const PatientForm = ({ apiBase, showToast, patient, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    phone: '',
    bloodGroup: '',
    address: '',
    registeredDate: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (patient) {
      // Formatting date for HTML input type="date"
      let formattedDate = '';
      if (patient.registeredDate) {
        formattedDate = new Date(patient.registeredDate).toISOString().split('T')[0];
      }
      
      setFormData({
        name: patient.name || '',
        age: patient.age || '',
        gender: patient.gender || '',
        phone: patient.phone || '',
        bloodGroup: patient.bloodGroup || '',
        address: patient.address || '',
        registeredDate: formattedDate
      });
    } else {
      // Default registration date is today
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        name: '',
        age: '',
        gender: '',
        phone: '',
        bloodGroup: '',
        address: '',
        registeredDate: today
      });
    }
  }, [patient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validations
    if (!formData.name.trim()) return showToast('Name is required', 'warning');
    if (!formData.age || isNaN(formData.age) || formData.age <= 0) return showToast('Valid age is required', 'warning');
    if (!formData.gender) return showToast('Gender is required', 'warning');
    if (!formData.phone.trim()) return showToast('Phone number is required', 'warning');

    setSubmitting(true);
    try {
      const url = patient 
        ? `${apiBase}/patients/${patient._id}` 
        : `${apiBase}/patients`;
      
      const method = patient ? 'PUT' : 'POST';
      
      // Clean up body
      const bodyData = {
        ...formData,
        age: Number(formData.age),
        // If registeredDate is empty, backend will use default (now)
        registeredDate: formData.registeredDate ? new Date(formData.registeredDate) : undefined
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
        throw new Error(data.message || 'Error saving patient records');
      }

      showToast(
        patient ? 'Patient details updated successfully' : 'Patient registered successfully', 
        'success'
      );
      
      onSave(); // Refresh patient list
      onClose(); // Close modal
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
          {patient ? 'Edit Patient Record' : 'Register New Patient'}
        </h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input 
              type="text" 
              name="name" 
              className="form-control" 
              placeholder="e.g. John Doe"
              value={formData.name} 
              onChange={handleChange}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Age (years) *</label>
              <input 
                type="number" 
                name="age" 
                className="form-control" 
                placeholder="e.g. 32"
                value={formData.age} 
                onChange={handleChange}
                min="0"
                max="125"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Gender *</label>
              <select 
                name="gender" 
                className="form-control" 
                value={formData.gender} 
                onChange={handleChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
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
            
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select 
                name="bloodGroup" 
                className="form-control" 
                value={formData.bloodGroup} 
                onChange={handleChange}
              >
                <option value="">Select Blood Group</option>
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
          </div>

          <div className="form-group">
            <label className="form-label">Home Address</label>
            <textarea 
              name="address" 
              className="form-control" 
              placeholder="e.g. 123 Main St, Apartment 4"
              value={formData.address} 
              onChange={handleChange}
              rows="3"
              style={{ resize: 'none' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Registered Date</label>
            <input 
              type="date" 
              name="registeredDate" 
              className="form-control" 
              value={formData.registeredDate} 
              onChange={handleChange}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
