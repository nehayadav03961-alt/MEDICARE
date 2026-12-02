const Appointment = require('../models/Appointment');

// GET appointments with optional query filters (?department=...&status=...&date=...&doctorName=...)
const getAppointments = async (req, res) => {
  try {
    const filter = {};

    if (req.query.department) filter.department = req.query.department;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) filter.appointmentDate = req.query.date;
    if (req.query.doctorName) filter.doctorName = req.query.doctorName;

    const appointments = await Appointment.find(filter).sort({ createdAt: -1 });
    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
  }
};

// POST a new appointment (blocks double-booking for active slots)
const createAppointment = async (req, res) => {
  try {
    const { doctorName, appointmentDate, timeSlot } = req.body;

    if (doctorName && appointmentDate && timeSlot) {
      const existingSlot = await Appointment.findOne({
        doctorName,
        appointmentDate,
        timeSlot,
        status: { $ne: 'Cancelled' }
      });

      if (existingSlot) {
        return res.status(409).json({
          message: `${doctorName} is already booked on ${appointmentDate} at ${timeSlot}`
        });
      }
    }

    const newAppointment = new Appointment(req.body);
    const savedAppointment = await newAppointment.save();
    res.status(201).json(savedAppointment);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create appointment', error: error.message });
  }
};

// PUT update appointment by ID (also checks slot conflict if rescheduling)
const updateAppointment = async (req, res) => {
  try {
    const current = await Appointment.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const nextDoctor = req.body.doctorName || current.doctorName;
    const nextDate = req.body.appointmentDate || current.appointmentDate;
    const nextSlot = req.body.timeSlot || current.timeSlot;
    const nextStatus = req.body.status || current.status;

    if (nextStatus !== 'Cancelled') {
      const conflict = await Appointment.findOne({
        _id: { $ne: req.params.id },
        doctorName: nextDoctor,
        appointmentDate: nextDate,
        timeSlot: nextSlot,
        status: { $ne: 'Cancelled' }
      });

      if (conflict) {
        return res.status(409).json({
          message: `Slot conflict: ${nextDoctor} already has an appointment on ${nextDate} at ${nextSlot}`
        });
      }
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedAppointment);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update appointment', error: error.message });
  }
};

// DELETE appointment by ID
const deleteAppointment = async (req, res) => {
  try {
    const deletedAppointment = await Appointment.findByIdAndDelete(req.params.id);

    if (!deletedAppointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json({ message: 'Appointment cancelled/deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Invalid appointment ID or delete failed', error: error.message });
  }
};

module.exports = {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment
};