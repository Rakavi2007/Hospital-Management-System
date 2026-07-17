const mongoose = require('mongoose');
require('dotenv').config();

const Patient = require('./models/Patient');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hospital_management';

const seedData = async () => {
  try {
    console.log('Connecting to database:', MONGO_URI);
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB. Clearing old data...');

    // Clear existing data
    await Patient.deleteMany({});
    await Doctor.deleteMany({});
    await Appointment.deleteMany({});
    console.log('Collections cleared.');

    // Seed Doctors
    console.log('Seeding doctors...');
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Sarah Jenkins',
        specialisation: 'Cardiology',
        qualification: 'MD, DM (Cardiology)',
        phone: '+1 (555) 123-4567',
        email: 'sarah.jenkins@hms.com',
        experience: 12,
        available: true
      },
      {
        name: 'Dr. Alex Patel',
        specialisation: 'Pediatrics',
        qualification: 'MD (Pediatrics)',
        phone: '+1 (555) 234-5678',
        email: 'alex.patel@hms.com',
        experience: 8,
        available: true
      },
      {
        name: 'Dr. Lisa Wong',
        specialisation: 'Neurology',
        qualification: 'MD, Ph.D. (Neurology)',
        phone: '+1 (555) 345-6789',
        email: 'lisa.wong@hms.com',
        experience: 15,
        available: false
      },
      {
        name: 'Dr. Michael Carter',
        specialisation: 'General Medicine',
        qualification: 'MBBS, MD',
        phone: '+1 (555) 456-7890',
        email: 'michael.carter@hms.com',
        experience: 5,
        available: true
      }
    ]);
    console.log(`Seeded ${doctors.length} doctors.`);

    // Seed Patients
    console.log('Seeding patients...');
    const patients = await Patient.insertMany([
      {
        name: 'John Doe',
        age: 45,
        gender: 'Male',
        phone: '+1 (555) 987-6543',
        bloodGroup: 'O+',
        address: '123 Elm Street, Springfield'
      },
      {
        name: 'Jane Smith',
        age: 32,
        gender: 'Female',
        phone: '+1 (555) 876-5432',
        bloodGroup: 'A-',
        address: '456 Oak Avenue, Shelbyville'
      },
      {
        name: 'Alex Johnson',
        age: 28,
        gender: 'Other',
        phone: '+1 (555) 765-4321',
        bloodGroup: 'B+',
        address: '789 Pine Road, Capital City'
      },
      {
        name: 'Alice Brown',
        age: 67,
        gender: 'Female',
        phone: '+1 (555) 654-3210',
        bloodGroup: 'AB+',
        address: '101 Maple Boulevard, Springfield'
      }
    ]);
    console.log(`Seeded ${patients.length} patients.`);

    // Seed Appointments
    console.log('Seeding appointments...');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);

    const appointments = await Appointment.insertMany([
      {
        patientId: patients[0]._id, // John Doe
        doctorId: doctors[0]._id,   // Dr. Sarah Jenkins
        date: tomorrow,
        time: '10:00 AM',
        reason: 'Routine cardiovascular checkup',
        status: 'scheduled'
      },
      {
        patientId: patients[1]._id, // Jane Smith
        doctorId: doctors[1]._id,   // Dr. Alex Patel
        date: tomorrow,
        time: '02:00 PM',
        reason: 'Pediatric checkup for toddler',
        status: 'scheduled'
      },
      {
        patientId: patients[2]._id, // Alex Johnson
        doctorId: doctors[3]._id,   // Dr. Michael Carter
        date: yesterday,
        time: '11:30 AM',
        reason: 'Follow-up on seasonal allergies',
        status: 'completed'
      },
      {
        patientId: patients[3]._id, // Alice Brown
        doctorId: doctors[2]._id,   // Dr. Lisa Wong
        date: nextWeek,
        time: '09:15 AM',
        reason: 'Neurological evaluation for persistent headaches',
        status: 'scheduled'
      }
    ]);
    console.log(`Seeded ${appointments.length} appointments.`);

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
