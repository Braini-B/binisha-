const express = require('express');
const router = express.Router();
const {
  issueCertificate,
  getMyCertificates,
  downloadCertificatePDF,
  verifyCertificate,
} = require('../controllers/certificateController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/issue', protect, authorize('organization', 'admin'), issueCertificate);
router.get('/my-certificates', protect, getMyCertificates);
router.get('/download/:id', downloadCertificatePDF);
router.get('/verify/:certId', verifyCertificate);

module.exports = router;
