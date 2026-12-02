const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];

function formatStatusClass(status) {
  return `status-${(status || 'Pending').toLowerCase()}`;
}

function AppointmentsTable({
  appointments,
  statusFilter,
  onStatusFilterChange,
  onStatusChange,
  onDelete,
  busyId
}) {
  return (
    <section id="appointments-section" className="appointments-section">
      <h2>Booked Appointments</h2>

      <div className="filter-bar">
        <label htmlFor="status-filter">Filter by Status:</label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
        >
          {STATUS_FILTERS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Patient Name</th>
              <th>Phone</th>
              <th>Department</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Time Slot</th>
              <th>Notes</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.length === 0 ? (
              <tr>
                <td colSpan="9">No appointments found for this filter.</td>
              </tr>
            ) : (
              appointments.map((appt) => {
                const currentStatus = appt.status || 'Pending';
                const isBusy = busyId === appt._id;

                return (
                  <tr key={appt._id}>
                    <td>{appt.patientName}</td>
                    <td>{appt.phone}</td>
                    <td>{appt.department}</td>
                    <td>{appt.doctorName}</td>
                    <td>{appt.appointmentDate || appt.date}</td>
                    <td>{appt.timeSlot}</td>
                    <td>{appt.notes || '-'}</td>
                    <td>
                      <span className={`status-badge ${formatStatusClass(currentStatus)}`}>
                        {currentStatus}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        {currentStatus === 'Pending' && (
                          <>
                            <button
                              type="button"
                              className="btn-action btn-confirm"
                              disabled={isBusy}
                              onClick={() => onStatusChange(appt._id, 'Confirmed')}
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              className="btn-action btn-cancel"
                              disabled={isBusy}
                              onClick={() => onStatusChange(appt._id, 'Cancelled')}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {currentStatus === 'Confirmed' && (
                          <>
                            <button
                              type="button"
                              className="btn-action btn-complete"
                              disabled={isBusy}
                              onClick={() => onStatusChange(appt._id, 'Completed')}
                            >
                              Complete
                            </button>
                            <button
                              type="button"
                              className="btn-action btn-cancel"
                              disabled={isBusy}
                              onClick={() => onStatusChange(appt._id, 'Cancelled')}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {currentStatus === 'Cancelled' && (
                          <button
                            type="button"
                            className="btn-action btn-confirm"
                            disabled={isBusy}
                            onClick={() => onStatusChange(appt._id, 'Confirmed')}
                          >
                            Re-Confirm
                          </button>
                        )}

                        <button
                          type="button"
                          className="btn-action btn-delete"
                          disabled={isBusy}
                          onClick={() => onDelete(appt._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AppointmentsTable;