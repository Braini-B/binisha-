const Certificate = require('../models/Certificate');
const Event = require('../models/Event');
const User = require('../models/User');
const { memoryStore } = require('../utils/memoryStore');
const { generateCertificatePDF } = require('../utils/pdfGenerator');
const crypto = require('crypto');

// @desc    Issue a new certificate
// @route   POST /api/certificates/issue
// @access  Private (Organization/Admin)
const issueCertificate = async (req, res) => {
  try {
    const { eventId, volunteerId } = req.body;

    if (!eventId || !volunteerId) {
      return res.status(400).json({ message: 'Event ID and Volunteer ID are required' });
    }

    // Get Event, Volunteer, Organization
    let event, volunteer, organization;
    try {
      event = await Event.findById(eventId);
      volunteer = await User.findById(volunteerId);
      organization = await User.findById(req.user.id);
    } catch (e) {}

    if (!event) event = memoryStore.events.find((e) => String(e._id) === String(eventId));
    if (!volunteer) volunteer = memoryStore.users.find((u) => String(u._id) === String(volunteerId));
    if (!organization) organization = memoryStore.users.find((u) => String(u._id) === String(req.user.id));

    if (!event || !volunteer) {
      return res.status(404).json({ message: 'Event or Volunteer not found' });
    }

    // Check if certificate already exists
    let existingCert;
    try {
      existingCert = await Certificate.findOne({ event: eventId, volunteer: volunteerId });
    } catch (e) {
      existingCert = memoryStore.certificates.find(
        (c) => String(c.event) === String(eventId) && String(c.volunteer) === String(volunteerId)
      );
    }

    if (!existingCert) {
      existingCert = memoryStore.certificates.find(
        (c) => String(c.event) === String(eventId) && String(c.volunteer) === String(volunteerId)
      );
    }

    if (existingCert) {
      return res.status(200).json({ message: 'Certificate already issued', certificate: existingCert });
    }

    const certNum = Math.floor(1000 + Math.random() * 9000);
    const certificateId = `V360-CERT-2026-${certNum}`;

    let certificate;
    try {
      certificate = await Certificate.create({
        certificateId,
        event: event._id,
        volunteer: volunteer._id,
        organization: organization ? organization._id : req.user.id,
        volunteerName: volunteer.name,
        eventTitle: event.title,
        organizationName: organization ? (organization.organizationName || organization.name) : (event.organizationName || 'Volunteer360 Organization'),
        hoursEarned: event.hours || 4,
        issueDate: new Date(),
      });
    } catch (err) {
      certificate = {
        _id: memoryStore.generateId('cert'),
        certificateId,
        event: event._id,
        volunteer: volunteer._id,
        organization: organization ? organization._id : req.user.id,
        volunteerName: volunteer.name,
        eventTitle: event.title,
        organizationName: organization ? (organization.organizationName || organization.name) : (event.organizationName || 'Volunteer360 Organization'),
        hoursEarned: event.hours || 4,
        issueDate: new Date(),
      };
      memoryStore.certificates.push(certificate);
    }

    res.status(201).json({ message: 'Certificate issued successfully', certificate });
  } catch (error) {
    res.status(500).json({ message: 'Server error issuing certificate', error: error.message });
  }
};

// @desc    Get certificates for logged-in volunteer
// @route   GET /api/certificates/my-certificates
// @access  Private (Volunteer)
const getMyCertificates = async (req, res) => {
  try {
    const volunteerId = req.user.id;
    let certs = [];

    try {
      certs = await Certificate.find({ volunteer: volunteerId }).sort({ issueDate: -1 });
    } catch (e) {
      certs = [];
    }

    if (!certs || certs.length === 0) {
      certs = memoryStore.certificates.filter((c) => String(c.volunteer) === String(volunteerId));
    }

    res.json(certs);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching certificates', error: error.message });
  }
};

// @desc    Download PDF Certificate
// @route   GET /api/certificates/download/:id
// @access  Public / Private
const downloadCertificatePDF = async (req, res) => {
  try {
    const { id } = req.params;
    let cert;

    try {
      cert = await Certificate.findById(id);
    } catch (e) {
      cert = memoryStore.certificates.find((c) => String(c._id) === String(id) || c.certificateId === id);
    }

    if (!cert) {
      cert = memoryStore.certificates.find((c) => String(c._id) === String(id) || c.certificateId === id);
    }

    if (!cert) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    const pdfBuffer = await generateCertificatePDF(cert);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=Volunteer360_Certificate_${cert.certificateId || 'V360'}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error('[PDF Download Error]:', error);
    res.status(500).json({ message: 'Error generating PDF certificate', error: error.message });
  }
};

// @desc    Verify Certificate authenticity
// @route   GET /api/certificates/verify/:certId
// @access  Public
const verifyCertificate = async (req, res) => {
  try {
    const { certId } = req.params;
    let cert;

    try {
      cert = await Certificate.findOne({ certificateId: certId });
    } catch (e) {
      cert = memoryStore.certificates.find((c) => c.certificateId === certId);
    }

    if (!cert) {
      cert = memoryStore.certificates.find((c) => c.certificateId === certId);
    }

    if (!cert) {
      return res.status(404).json({ valid: false, message: 'Certificate ID not recognized' });
    }

    res.json({
      valid: true,
      certificate: cert,
      verificationMessage: 'Verified official Volunteer360 digital certificate.',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error verifying certificate', error: error.message });
  }
};

module.exports = { issueCertificate, getMyCertificates, downloadCertificatePDF, verifyCertificate };
