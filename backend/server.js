const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectDB = require('./config/db');
const patientRoutes = require('./routes/patientRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');

// Track DB connection state so routes can respond appropriately when DB is down.
let dbConnected = false;
connectDB().then(() => {
  dbConnected = true;
}).catch(err => {
  dbConnected = false;
  console.error('Initial MongoDB connection failed. Server will start without DB.');
});

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // For development simplicity, allow all. In production we would restrict it to client URL.
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);

// Simple middleware to reject requests that require DB when not connected
app.use((req, res, next) => {
  // allow health check and static endpoints even if DB is down
  if (!dbConnected && req.path.startsWith('/api')) {
    return res.status(503).json({ message: 'Service temporarily unavailable - database disconnected' });
  }
  next();
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong on the server',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;

// Start Server listener
app.listen(PORT, () => {
  console.log(`Server running in development mode on port ${PORT}`);
});
