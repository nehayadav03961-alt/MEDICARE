const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('./config/db');
const Doctor = require('./models/doctor');

const initialDoctors = [
  {
    name: 'Dr. Neha Yadav',
    specialization: 'General Medicine',
    department: 'General Medicine',
    availableDays: 'Mon - Fri',
    consultationFee: 500,
    isActive: true
  },
  {
    name: 'Dr. Rajesh Sharma',
    specialization: 'Cardiology',
    department: 'Cardiology',
    availableDays: 'Mon, Wed, Fri',
    consultationFee: 800,
    isActive: true
  },
  {
    name: 'Dr. Priya Patel',
    specialization: 'Pediatrics',
    department: 'Pediatrics',
    availableDays: 'Tue, Thu, Sat',
    consultationFee: 600,
    isActive: true
  },
  {
    name: 'Dr. Vikram Desai',
    specialization: 'Dermatology',
    department: 'Dermatology',
    availableDays: 'Mon - Thu',
    consultationFee: 700,
    isActive: true
  },
  {
    name: 'Dr. Chaitanya',
    specialization: 'Heart Surgeon',
    department: 'Cardiology',
    availableDays: 'Thu-Fri',
    consultationFee: 1000,
    isActive: true
  }
];

const seedDoctors = async () => {
  try {
    await connectDB();

    for (const docData of initialDoctors) {
      await Doctor.findOneAndUpdate(
        { name: docData.name, department: docData.department },
        { $setOnInsert: docData },
        { upsert: true, new: true }
      );
    }

    const totalDoctors = await Doctor.countDocuments();
    console.log(`Doctors seeded successfully. Total doctors in MongoDB: ${totalDoctors}`);
  } catch (error) {
    console.error('Error seeding doctors:', error.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

seedDoctors();