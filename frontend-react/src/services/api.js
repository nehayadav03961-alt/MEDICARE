export const APPOINTMENTS_API = 'http://localhost:5000/api/appointments';
export const DOCTORS_API = 'http://localhost:5000/api/doctors';

export const fallbackDoctors = [
  {
    name: 'Dr. Neha Yadav',
    specialization: 'General Medicine',
    department: 'General Medicine',
    availableDays: 'Mon - Fri',
    consultationFee: 500
  },
  {
    name: 'Dr. Rajesh Sharma',
    specialization: 'Cardiology',
    department: 'Cardiology',
    availableDays: 'Mon, Wed, Fri',
    consultationFee: 800
  },
  {
    name: 'Dr. Priya Patel',
    specialization: 'Pediatrics',
    department: 'Pediatrics',
    availableDays: 'Tue, Thu, Sat',
    consultationFee: 600
  }
];

export async function fetchDoctors() {
  const response = await fetch(DOCTORS_API);
  if (!response.ok) {
    throw new Error('Failed to fetch doctors');
  }
  return response.json();
}

export async function fetchAppointments(status = 'All') {
  const url =
    status && status !== 'All'
      ? `${APPOINTMENTS_API}?status=${encodeURIComponent(status)}`
      : APPOINTMENTS_API;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Failed to fetch appointments');
  }
  return response.json();
}

export async function createAppointment(payload) {
  const response = await fetch(APPOINTMENTS_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

export async function updateAppointment(id, payload) {
  const response = await fetch(`${APPOINTMENTS_API}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

export async function deleteAppointmentById(id) {
  const response = await fetch(`${APPOINTMENTS_API}/${id}`, {
    method: 'DELETE'
  });
  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}