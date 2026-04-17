const express = require('express');
const router = express.Router();
const {
  getIrrigationSchedules,
  createIrrigationSchedule,
  updateIrrigationSchedule,
  deleteIrrigationSchedule,
} = require('../controllers/irrigationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getIrrigationSchedules).post(createIrrigationSchedule);
router.route('/:id').put(updateIrrigationSchedule).delete(deleteIrrigationSchedule);

module.exports = router;
