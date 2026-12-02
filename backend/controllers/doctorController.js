const fs = require('fs');
const path = require('path');
const Doctor = require('../models/doctor');

const doctorsFilePath = path.join(__dirname, '..', 'data', 'doctors.json');

// GET doctors from MongoDB (falls back to data/doctors.json if collection is empty)
const getDoctors = async (req, res) => {
  try {
    const filter = {};
    if (req.query.department) {
      filter.department = req.query.department;
    }

    const dbDoctors = await Doctor.find(filter);
    if (dbDoctors.length > 0 || req.query.department) {
      return res.status(200).json(dbDoctors);
    }

    fs.readFile(doctorsFilePath, 'utf8', (err, data) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to read doctors data' });
      }
      res.status(200).json(JSON.parse(data));
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch doctors', error: error.message });
  }
};

// POST a new doctor into MongoDB
const createDoctor = async (req, res) => {
  try {
    const newDoctor = new Doctor(req.body);
    const savedDoctor = await newDoctor.save();
    res.status(201).json(savedDoctor);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create doctor', error: error.message });
  }
};

module.exports = { getDoctors, createDoctor };