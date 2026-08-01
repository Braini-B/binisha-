const express = require('express');
const router = express.Router();
const {
  registerVolunteer,
  registerOrganization,
  loginUser,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register/volunteer', registerVolunteer);
router.post('/register/organization', registerOrganization);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

module.exports = router;
