import React, { useState, useEffect } from 'react';
import { X, Calendar } from 'lucide-react';

const AppointmentForm = ({ apiBase, showToast, onClose, onSave }) => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    date: '',
    time: '',
    reason: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        setLoadingOptions(true);
        const [patientsRes, doctorsRes] = await Promise.all([
          fetch(`${apiBase}/patients`).then(res => res.json()),
          // Only bookable with available/active doctors
          fetch(`${apiBase}/doctors`).then(res => res.json())
        ]);

        setPatients(patientsRes);
        // Filter out unavailable doctors
        setDoctors(doctorsRes.filter(doc => doc.available));
      } catch (error) {
        console.error('Error fetching appointment options:', error);
        showToast('Failed to load patient or doctor directories', 'danger');
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchOptions();

    // Default booking date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setFormData(prev => ({
      ...prev,
      date: tomorrow.toISOString().split('T')[0]
    }));
  }, [apiBase]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.patientId) return showToast('Please select a patient', 'warning');
    if (!formData.doctorId) return showToast('Please select a consulting doctor', 'warning');
    if (!formData.date) return showToast('Please select an appointment date', 'warning');
    if (!formData.time.trim()) return showToast('Please specify a consultation time slot', 'warning');

    setSubmitting(true);
    try {
      const res = await fetch(`${apiBase}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          date: new Date(formData.date)
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to book appointment');
      }

      showToast('Appointment booked successfully', 'success');
      onSave();
      onClose();
    } catch (error) {
      console.error(error);
      showToast(error.message, 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  // Pre-configured time slots for simple selection
  const timeSlots = [
    '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', 
    '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', 
    '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM'
  ];

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel fade-in" style={{ maxWidth: '550px' }}>
        <button className="modal-close" onClick={onClose}>
          <X size={20} />
        </button>

        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
          <Calendar style={{ color: 'var(--accent)' }} />
          Book Consultation Slot
        </h2>

        {loadingOptions ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--accent)' }}>
            Fetching available staff lists...
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Select Patient *</label>
              <select
                name="patientId"
                className="form-control"
                value={formData.patientId}
                onChange={handleChange}
                required
              >
                <option value="">Choose patient...</option>
                {patients.map(pat => (
                  <option key={pat._id} value={pat._id}>
                    {pat.name} (Age: {pat.age}, Phone: {pat.phone})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Select Doctor *</label>
              <select
                name="doctorId"
                className="form-control"
                value={formData.doctorId}
                onChange={handleChange}
                required
              >
                <option value="">Choose available doctor...</option>
                {doctors.map(doc => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialisation} ({doc.qualification})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Appointment Date *</label>
                <input
                  type="date"
                  name="date"
                  className="form-control"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Time Slot *</label>
                <select
                  name="time"
                  className="form-control"
                  value={formData.time}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose time slot...</option>
                  {timeSlots.map((slot, index) => (
                    <option key={index} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Reason for Visit</label>
              <textarea
                name="reason"
                className="form-control"
                placeholder="e.g. Annual physical, chronic migraine check, lab review..."
                value={formData.reason}
                onChange={handleChange}
                rows="3"
                style={{ resize: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AppointmentForm;
