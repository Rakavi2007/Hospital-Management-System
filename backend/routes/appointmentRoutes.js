const express = require('express');
const router = express.Router();
const {
  bookAppointment,
  getAllAppointments,
  getOneAppointment,
  updateAppointment,
  deleteAppointment
} = require('../controllers/appointmentController');

router.route('/')
  .post(bookAppointment)
  .get(getAllAppointments);

router.route('/:id')
  .get(getOneAppointment)
  .put(updateAppointment)
  .delete(deleteAppointment);

module.exports = router;
