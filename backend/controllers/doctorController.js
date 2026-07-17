const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

// @desc    Add Doctor
// @route   POST /api/doctors
// @access  Public
exports.addDoctor = async (req, res) => {
  try {
    const { name, specialisation, qualification, phone, email, experience, available } = req.body;
    
    // Check if email already exists
    const emailExists = await Doctor.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'A doctor with this email already exists' });
    }

    const doctor = await Doctor.create({
      name,
      specialisation,
      qualification,
      phone,
      email,
      experience,
      available: available !== undefined ? available : true
    });

    res.status(201).json(doctor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get All Doctors (with specialisation filter and optional name filter)
// @route   GET /api/doctors
// @access  Public
exports.getAllDoctors = async (req, res) => {
  try {
    const query = {};

    // Filter by specialisation
    if (req.query.specialisation) {
      query.specialisation = { $regex: req.query.specialisation, $options: 'i' };
    }

    // Optional name search filter
    if (req.query.name) {
      query.name = { $regex: req.query.name, $options: 'i' };
    }

    const doctors = await Doctor.find(query).sort({ createdAt: -1 });
    res.status(200).json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get One Doctor
// @route   GET /api/doctors/:id
// @access  Public
exports.getOneDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.status(200).json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Doctor
// @route   PUT /api/doctors/:id
// @access  Public
exports.updateDoctor = async (req, res) => {
  try {
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedDoctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.status(200).json(updatedDoctor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete Doctor
// @route   DELETE /api/doctors/:id
// @access  Public
exports.deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Cascade delete: Remove all appointments for this doctor
    await Appointment.deleteMany({ doctorId: req.params.id });

    res.status(200).json({ message: 'Doctor and associated appointments deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
