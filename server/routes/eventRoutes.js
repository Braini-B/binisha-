const express = require('express');
const router = express.Router();
const {
  getEvents,
  getEventById,
  createEvent,
  getMyOrganizationEvents,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getEvents);
router.get('/organization/my-events', protect, authorize('organization', 'admin'), getMyOrganizationEvents);
router.get('/:id', getEventById);
router.post('/', protect, authorize('organization', 'admin'), createEvent);
router.put('/:id', protect, authorize('organization', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organization', 'admin'), deleteEvent);

module.exports = router;
