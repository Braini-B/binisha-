const express = require('express');
const router = express.Router();
const {
  checkInVolunteer,
  manualCheckIn,
  getEventAttendance,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/check-in', protect, checkInVolunteer);
router.post('/manual', protect, authorize('organization', 'admin'), manualCheckIn);
router.get('/event/:eventId', protect, authorize('organization', 'admin'), getEventAttendance);

module.exports = router;
