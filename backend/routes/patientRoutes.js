const express = require('express');
const router = express.Router();
const {
  addPatient,
  getAllPatients,
  getOnePatient,
  updatePatient,
  deletePatient
} = require('../controllers/patientController');

router.route('/')
  .post(addPatient)
  .get(getAllPatients);

router.route('/:id')
  .get(getOnePatient)
  .put(updatePatient)
  .delete(deletePatient);

module.exports = router;
