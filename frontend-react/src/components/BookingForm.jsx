import { useEffect, useState } from 'react';
import { createAppointment } from '../services/api';

const DRAFT_STORAGE_KEY = 'medicare_booking_draft';

const TIME_SLOTS = [
  '09:00 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '04:00 PM',
  '06:00 PM'
];

function BookingForm({ doctors, onBookingSuccess }) {
  const [formData, setFormData] = useState({
    patientName: '',
    phone: '',
    department: '',
    doctorName: '',
    date: '',
    timeSlot: '',
    notes: ''
  });
  const [message, setMessage] = useState({ text: '', isError: false });
  const [submitting, setSubmitting] = useState(false);

  // Restore saved draft from localStorage on initial mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        setFormData((prev) => ({ ...prev, ...JSON.parse(savedDraft) }));
      }
    } catch {
      // Ignore malformed draft
    }
  }, []);

  // Auto-save form draft to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
    } catch {
      // Ignore storage quota issues
    }
  }, [formData]);

  const departments = Array.from(
    new Set(doctors.map((doc) => doc.department || doc.specialization).filter(Boolean))
  );

  const filteredDoctors = formData.department
    ? doctors.filter(
        (doc) => (doc.department || doc.specialization) === formData.department
      )
    : doctors;

  const today = new Date().toISOString().split('T')[0];

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === 'department') {
      setFormData((prev) => ({
        ...prev,
        department: value,
        doctorName: ''
      }));
      return;
    }

    if (name === 'doctorName') {
      const matchedDoctor = doctors.find((doc) => doc.name === value);
      setFormData((prev) => ({
        ...prev,
        doctorName: value,
        department: matchedDoctor
          ? matchedDoctor.department || matchedDoctor.specialization
          : prev.department
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage({ text: '', isError: false });

    const trimmedName = formData.patientName.trim();
    const cleanedPhone = formData.phone.trim();

    if (trimmedName.length < 2) {
      setMessage({ text: 'Please enter a valid patient name (at least 2 characters).', isError: true });
      return;
    }

    if (!/^\d{10}$/.test(cleanedPhone)) {
      setMessage({ text: 'Please enter a valid 10-digit phone number.', isError: true });
      return;
    }

    if (!formData.department || !formData.doctorName || !formData.date || !formData.timeSlot) {
      setMessage({ text: 'Please fill out all required appointment fields.', isError: true });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        patientName: trimmedName,
        phone: cleanedPhone,
        department: formData.department,
        doctorName: formData.doctorName,
        appointmentDate: formData.date,
        date: formData.date,
        timeSlot: formData.timeSlot,
        notes: formData.notes.trim(),
        status: 'Pending'
      };

      const result = await createAppointment(payload);

      if (!result.ok) {
        const detail = result.data?.error ? ` (${result.data.error})` : '';
        setMessage({
          text: `${result.data?.message || 'Unable to book appointment. Please try another slot.'}${detail}`,
          isError: true
        });
        return;
      }

      setMessage({
        text: `Appointment request submitted for ${trimmedName} with ${formData.doctorName} on ${formData.date} at ${formData.timeSlot} (Status: Pending).`,
        isError: false
      });

      const resetState = {
        patientName: '',
        phone: '',
        department: '',
        doctorName: '',
        date: '',
        timeSlot: '',
        notes: ''
      };
      setFormData(resetState);
      localStorage.removeItem(DRAFT_STORAGE_KEY);

      if (onBookingSuccess) {
        onBookingSuccess();
      }
    } catch {
      setMessage({
        text: 'Network error: Unable to reach the server on port 5000.',
        isError: true
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="booking" className="booking">
      <h2>Book an Appointment</h2>
      <form className="booking-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="patientName">Patient Name *</label>
          <input
            type="text"
            id="patientName"
            name="patientName"
            placeholder="Enter full name"
            value={formData.patientName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            placeholder="10-digit mobile number"
            maxLength="10"
            value={formData.phone}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="department">Department *</label>
          <select
            id="department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
          >
            <option value="">-- Select Department --</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="doctorName">Select Doctor *</label>
          <select
            id="doctorName"
            name="doctorName"
            value={formData.doctorName}
            onChange={handleChange}
            required
          >
            <option value="">-- Select Doctor --</option>
            {filteredDoctors.map((doc, idx) => (
              <option key={doc._id || `${doc.name}-${idx}`} value={doc.name}>
                {doc.name} ({doc.department || doc.specialization})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Preferred Date *</label>
          <input
            type="date"
            id="date"
            name="date"
            min={today}
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="timeSlot">Preferred Time Slot *</label>
          <select
            id="timeSlot"
            name="timeSlot"
            value={formData.timeSlot}
            onChange={handleChange}
            required
          >
            <option value="">-- Select Time Slot --</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group full-width">
          <label htmlFor="notes">Symptoms / Additional Notes</label>
          <textarea
            id="notes"
            name="notes"
            rows="3"
            placeholder="Briefly describe your symptoms or reason for visit..."
            value={formData.notes}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn submit-btn" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Confirm Appointment'}
        </button>

        {message.text && (
          <p
            className="form-message"
            style={{ color: message.isError ? '#dc2626' : '#16a34a' }}
          >
            {message.text}
          </p>
        )}
      </form>
    </section>
  );
}

export default BookingForm;