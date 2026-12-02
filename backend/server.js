const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const requestLogger = require('./middleware/logger');
const appointmentRoutes = require('./routes/appointmentRoutes');
const doctorRoutes = require('./routes/doctorRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(requestLogger);

connectDB();

app.get('/', (req, res) => {
  res.json({ message: 'MediCare backend server is running' });
});

app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});