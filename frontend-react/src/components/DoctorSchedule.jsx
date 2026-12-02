import { useState } from 'react';

function DoctorSchedule({ doctors }) {
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');

  const specializations = [
    'All',
    ...Array.from(
      new Set(doctors.map((doc) => doc.specialization || doc.department).filter(Boolean))
    )
  ];

  const filteredDoctors =
    selectedSpecialization === 'All'
      ? doctors
      : doctors.filter(
          (doc) => (doc.specialization || doc.department) === selectedSpecialization
        );

  return (
    <section id="doctors" className="doctors">
      <h2>Available Doctors &amp; Schedules</h2>

      <div className="filter-bar">
        <label htmlFor="specialization-filter">Filter by Specialization:</label>
        <select
          id="specialization-filter"
          value={selectedSpecialization}
          onChange={(e) => setSelectedSpecialization(e.target.value)}
        >
          {specializations.map((spec) => (
            <option key={spec} value={spec}>
              {spec === 'All' ? 'All Specializations' : spec}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Doctor Name</th>
              <th>Specialization</th>
              <th>Available Days</th>
              <th>Consultation Fee</th>
            </tr>
          </thead>
          <tbody>
            {filteredDoctors.length === 0 ? (
              <tr>
                <td colSpan="4">No doctors available for this specialization.</td>
              </tr>
            ) : (
              filteredDoctors.map((doc, index) => (
                <tr key={doc._id || `${doc.name}-${index}`}>
                  <td>{doc.name}</td>
                  <td>{doc.specialization || doc.department}</td>
                  <td>{doc.availableDays}</td>
                  <td>&#8377;{doc.consultationFee}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default DoctorSchedule;