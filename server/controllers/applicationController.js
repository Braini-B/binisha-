const Application = require('../models/Application');
const Event = require('../models/Event');
const { memoryStore } = require('../utils/memoryStore');

// @desc    Apply to an event
// @route   POST /api/applications
// @access  Private (Volunteer)
const applyToEvent = async (req, res) => {
  try {
    const { eventId, motivation } = req.body;
    const volunteerId = req.user.id;

    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required' });
    }

    // Check if event exists
    let event;
    try {
      event = await Event.findById(eventId);
    } catch (e) {
      event = memoryStore.events.find((evt) => String(evt._id) === String(eventId));
    }

    if (!event) {
      event = memoryStore.events.find((evt) => String(evt._id) === String(eventId));
    }

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check for existing application
    let existingApp;
    try {
      existingApp = await Application.findOne({ event: eventId, volunteer: volunteerId });
    } catch (e) {
      existingApp = memoryStore.applications.find(
        (app) => String(app.event) === String(eventId) && String(app.volunteer) === String(volunteerId)
      );
    }

    if (!existingApp) {
      existingApp = memoryStore.applications.find(
        (app) => String(app.event) === String(eventId) && String(app.volunteer) === String(volunteerId)
      );
    }

    if (existingApp) {
      return res.status(400).json({ message: 'You have already applied to this event' });
    }

    // Create Application
    let newApp;
    try {
      newApp = await Application.create({
        event: eventId,
        volunteer: volunteerId,
        motivation: motivation || '',
        status: 'pending',
      });
    } catch (err) {
      newApp = {
        _id: memoryStore.generateId('app'),
        event: eventId,
        volunteer: volunteerId,
        motivation: motivation || '',
        status: 'pending',
        appliedAt: new Date(),
      };
      memoryStore.applications.push(newApp);
    }

    // Increment registered count
    if (event.registeredCount !== undefined) {
      event.registeredCount += 1;
      if (event.save && typeof event.save === 'function') {
        try {
          await event.save();
        } catch (e) {}
      }
    }

    res.status(201).json({ message: 'Application submitted successfully', application: newApp });
  } catch (error) {
    res.status(500).json({ message: 'Server error applying to event', error: error.message });
  }
};

// @desc    Get volunteer's applications
// @route   GET /api/applications/my-applications
// @access  Private (Volunteer)
const getMyApplications = async (req, res) => {
  try {
    const volunteerId = req.user.id;
    let apps = [];

    try {
      apps = await Application.find({ volunteer: volunteerId })
        .populate({
          path: 'event',
          populate: { path: 'organization', select: 'name organizationName avatar' },
        })
        .sort({ appliedAt: -1 });
    } catch (e) {
      apps = [];
    }

    if (!apps || apps.length === 0) {
      // Memory Store fallback join
      const rawApps = memoryStore.applications.filter((a) => String(a.volunteer) === String(volunteerId));
      apps = rawApps.map((app) => {
        const evtObj = memoryStore.events.find((e) => String(e._id) === String(app.event));
        return {
          ...app,
          event: evtObj || { title: 'Volunteer Event', hours: 4, date: new Date() },
        };
      });
    }

    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching applications', error: error.message });
  }
};

// @desc    Get applications for a specific event (Organization)
// @route   GET /api/applications/event/:eventId
// @access  Private (Organization/Admin)
const getEventApplications = async (req, res) => {
  try {
    const { eventId } = req.params;
    let apps = [];

    try {
      apps = await Application.find({ event: eventId })
        .populate('volunteer', 'name email avatar phone location skills totalHours badges')
        .sort({ appliedAt: -1 });
    } catch (e) {
      apps = [];
    }

    if (!apps || apps.length === 0) {
      const rawApps = memoryStore.applications.filter((a) => String(a.event) === String(eventId));
      apps = rawApps.map((app) => {
        const vol = memoryStore.users.find((u) => String(u._id) === String(app.volunteer));
        return {
          ...app,
          volunteer: vol || { name: 'Volunteer Applicant', email: 'vol@example.com' },
        };
      });
    }

    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching event applications', error: error.message });
  }
};

// @desc    Update application status (Approve/Reject)
// @route   PUT /api/applications/:id/status
// @access  Private (Organization/Admin)
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'approved' or 'rejected' or 'completed'

    if (!['pending', 'approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    let app;
    try {
      app = await Application.findById(id);
    } catch (e) {
      app = memoryStore.applications.find((a) => String(a._id) === String(id));
    }

    if (!app) {
      app = memoryStore.applications.find((a) => String(a._id) === String(id));
    }

    if (!app) {
      return res.status(404).json({ message: 'Application not found' });
    }

    app.status = status;

    if (app.save && typeof app.save === 'function') {
      try {
        await app.save();
      } catch (e) {}
    }

    res.json({ message: `Application status updated to ${status}`, application: app });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating application status', error: error.message });
  }
};

module.exports = { applyToEvent, getMyApplications, getEventApplications, updateApplicationStatus };
