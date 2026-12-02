import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DoctorSchedule from './components/DoctorSchedule';
import BookingForm from './components/BookingForm';
import AppointmentsTable from './components/AppointmentsTable';
import Footer from './components/Footer';
import {
  deleteAppointmentById,
  fallbackDoctors,
  fetchAppointments,
  fetchDoctors,
  updateAppointment
} from './services/api';

function App() {
  const [doctors, setDoctors] = useState(fallbackDoctors);
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [busyId, setBusyId] = useState('');

  const loadDoctorsData = useCallback(async () => {
    try {
      const data = await fetchDoctors();
      if (Array.isArray(data) && data.length > 0) {
        setDoctors(data);
      }
    } catch {
      setDoctors(fallbackDoctors);
    }
  }, []);

  const loadAppointmentsData = useCallback(async (filterValue) => {
    try {
      const data = await fetchAppointments(filterValue);
      setAppointments(Array.isArray(data) ? data : []);
    } catch {
      setAppointments([]);
    }
  }, []);

  useEffect(() => {
    loadDoctorsData();
  }, [loadDoctorsData]);

  useEffect(() => {
    loadAppointmentsData(statusFilter);
  }, [statusFilter, loadAppointmentsData]);

  async function handleStatusChange(id, nextStatus) {
    setBusyId(id);
    try {
      const result = await updateAppointment(id, { status: nextStatus });
      if (result.ok) {
        await loadAppointmentsData(statusFilter);
      }
    } finally {
      setBusyId('');
    }
  }

  async function handleDelete(id) {
    setBusyId(id);
    try {
      const result = await deleteAppointmentById(id);
      if (result.ok) {
        await loadAppointmentsData(statusFilter);
      }
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="app-container">
      <Navbar />
      <main>
        <Hero />
        <DoctorSchedule doctors={doctors} />
        <BookingForm
          doctors={doctors}
          onBookingSuccess={() => loadAppointmentsData(statusFilter)}
        />
        <AppointmentsTable
          appointments={appointments}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
          busyId={busyId}
        />
      </main>
      <Footer />
    </div>
  );
}

export default App;