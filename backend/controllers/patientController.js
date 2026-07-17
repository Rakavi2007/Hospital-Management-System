const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

// @desc    Add Patient
// @route   POST /api/patients
// @access  Public
exports.addPatient = async (req, res) => {
  try {
    const { name, age, gender, phone, bloodGroup, address, registeredDate } = req.body;
    
    const patient = await Patient.create({
      name,
      age,
      gender,
      phone,
      bloodGroup,
      address,
      registeredDate: registeredDate || undefined
    });

    res.status(201).json(patient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get All Patients (with filtering by bloodGroup and search by name)
// @route   GET /api/patients
// @access  Public
exports.getAllPatients = async (req, res) => {
  try {
    const query = {};

    // Filter by blood group
    if (req.query.bloodGroup) {
      query.bloodGroup = req.query.bloodGroup;
    }

    // Search by name (case-insensitive regex)
    if (req.query.name) {
      query.name = { $regex: req.query.name, $options: 'i' };
    }

    const patients = await Patient.find(query).sort({ createdAt: -1 });
    res.status(200).json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get One Patient
// @route   GET /api/patients/:id
// @access  Public
exports.getOnePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.status(200).json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Patient
// @route   PUT /api/patients/:id
// @access  Public
exports.updatePatient = async (req, res) => {
  try {
    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedPatient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.status(200).json(updatedPatient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete Patient
// @route   DELETE /api/patients/:id
// @access  Public
exports.deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Cascade delete: Remove all appointments for this patient
    await Appointment.deleteMany({ patientId: req.params.id });

    res.status(200).json({ message: 'Patient and associated appointments deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
