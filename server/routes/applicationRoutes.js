const express = require('express');
const router = express.Router();
const {
  applyToEvent,
  getMyApplications,
  getEventApplications,
  updateApplicationStatus,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, authorize('volunteer', 'admin'), applyToEvent);
router.get('/my-applications', protect, authorize('volunteer', 'admin'), getMyApplications);
router.get('/event/:eventId', protect, authorize('organization', 'admin'), getEventApplications);
router.put('/:id/status', protect, authorize('organization', 'admin'), updateApplicationStatus);

module.exports = router;
