const express = require('express');
const router = express.Router();
const {
  getResources,
  createResource,
  updateResource,
  deleteResource,
  getResourceSummary,
} = require('../controllers/resourceController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/summary', getResourceSummary);
router.route('/').get(getResources).post(createResource);
router.route('/:id').put(updateResource).delete(deleteResource);

module.exports = router;
