const express = require('express');
const router = express.Router();
const {
  addDoctor,
  getAllDoctors,
  getOneDoctor,
  updateDoctor,
  deleteDoctor
} = require('../controllers/doctorController');

router.route('/')
  .post(addDoctor)
  .get(getAllDoctors);

router.route('/:id')
  .get(getOneDoctor)
  .put(updateDoctor)
  .delete(deleteDoctor);

module.exports = router;
