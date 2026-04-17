const express = require('express');
const router = express.Router();
const {
  getActivities,
  getActivity,
  createActivity,
  updateActivity,
  deleteActivity,
} = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(getActivities).post(createActivity);
router.route('/:id').get(getActivity).put(updateActivity).delete(deleteActivity);

module.exports = router;
