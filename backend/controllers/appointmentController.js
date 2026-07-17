const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// @desc    Book Appointment
// @route   POST /api/appointments
// @access  Public
exports.bookAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, time, reason } = req.body;

    // Verify patient exists
    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Verify doctor exists and is active/available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    if (!doctor.available) {
      return res.status(400).json({ message: 'Doctor is not available for appointments' });
    }

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      date,
      time,
      reason,
      status: 'scheduled'
    });

    // Populate patient and doctor info for the response
    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('patientId', 'name phone')
      .populate('doctorId', 'name specialisation');

    res.status(201).json(populatedAppointment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get All Appointments
// @route   GET /api/appointments
// @access  Public
exports.getAllAppointments = async (req, res) => {
  try {
    const query = {};

    if (req.query.doctorId) {
      query.doctorId = req.query.doctorId;
    }
    if (req.query.patientId) {
      query.patientId = req.query.patientId;
    }

    const appointments = await Appointment.find(query)
      .populate('patientId', 'name age gender phone bloodGroup')
      .populate('doctorId', 'name specialisation qualification phone email')
      .sort({ date: 1, time: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get One Appointment
// @route   GET /api/appointments/:id
// @access  Public
exports.getOneAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'name age gender phone')
      .populate('doctorId', 'name specialisation qualification phone');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Appointment
// @route   PUT /api/appointments/:id
// @access  Public
exports.updateAppointment = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (status && !['scheduled', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body, // allows updating status or other details like date/time
      { new: true, runValidators: true }
    )
    .populate('patientId', 'name phone')
    .populate('doctorId', 'name specialisation');

    if (!updatedAppointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.status(200).json(updatedAppointment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete Appointment
// @route   DELETE /api/appointments/:id
// @access  Public
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    res.status(200).json({ message: 'Appointment cancelled/deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
