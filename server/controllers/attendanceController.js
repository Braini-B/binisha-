const Attendance = require('../models/Attendance');
const Event = require('../models/Event');
const User = require('../models/User');
const Application = require('../models/Application');
const { memoryStore } = require('../utils/memoryStore');

// Helper to award volunteer hours and check badge milestones
const awardVolunteerHoursAndBadges = async (volunteerId, hoursEarned) => {
  let user;
  try {
    user = await User.findById(volunteerId);
  } catch (e) {
    user = memoryStore.users.find((u) => String(u._id) === String(volunteerId));
  }

  if (!user) {
    user = memoryStore.users.find((u) => String(u._id) === String(volunteerId));
  }

  if (user) {
    user.totalHours = (user.totalHours || 0) + Number(hoursEarned);
    user.badges = user.badges || [];

    // Milestone badges check
    if (user.totalHours >= 10 && !user.badges.some((b) => b.name === 'Bronze Volunteer')) {
      user.badges.push({ name: 'Bronze Volunteer', earnedAt: new Date(), icon: '🥉' });
    }
    if (user.totalHours >= 25 && !user.badges.some((b) => b.name === 'Silver Volunteer')) {
      user.badges.push({ name: 'Silver Volunteer', earnedAt: new Date(), icon: '🥈' });
    }
    if (user.totalHours >= 50 && !user.badges.some((b) => b.name === 'Gold Star Volunteer')) {
      user.badges.push({ name: 'Gold Star Volunteer', earnedAt: new Date(), icon: '🌟' });
    }
    if (user.totalHours >= 100 && !user.badges.some((b) => b.name === 'Century Master')) {
      user.badges.push({ name: 'Century Master', earnedAt: new Date(), icon: '👑' });
    }

    if (user.save && typeof user.save === 'function') {
      try {
        await user.save();
      } catch (e) {}
    }
  }

  return user;
};

// @desc    Check in via QR / Check-in Code
// @route   POST /api/attendance/check-in
// @access  Private (Volunteer or Organization)
const checkInVolunteer = async (req, res) => {
  try {
    const { checkInCode, eventId, volunteerId: paramVolId } = req.body;
    const targetVolunteerId = paramVolId || req.user.id;

    if (!checkInCode && !eventId) {
      return res.status(400).json({ message: 'Check-in Code or Event ID is required' });
    }

    // Find Event by code or ID
    let event;
    try {
      if (checkInCode) {
        event = await Event.findOne({ checkInCode });
      }
      if (!event && eventId) {
        event = await Event.findById(eventId);
      }
    } catch (e) {
      event = null;
    }

    if (!event) {
      if (checkInCode) {
        event = memoryStore.events.find((e) => e.checkInCode === checkInCode);
      }
      if (!event && eventId) {
        event = memoryStore.events.find((e) => String(e._id) === String(eventId));
      }
    }

    if (!event) {
      return res.status(404).json({ message: 'Invalid check-in code or event not found' });
    }

    // Check for existing attendance
    let existingAtt;
    try {
      existingAtt = await Attendance.findOne({ event: event._id, volunteer: targetVolunteerId });
    } catch (e) {
      existingAtt = memoryStore.attendances.find(
        (a) => String(a.event) === String(event._id) && String(a.volunteer) === String(targetVolunteerId)
      );
    }

    if (!existingAtt) {
      existingAtt = memoryStore.attendances.find(
        (a) => String(a.event) === String(event._id) && String(a.volunteer) === String(targetVolunteerId)
      );
    }

    if (existingAtt) {
      return res.status(400).json({ message: 'Attendance already recorded for this event', attendance: existingAtt });
    }

    // Record Attendance
    let attendance;
    try {
      attendance = await Attendance.create({
        event: event._id,
        volunteer: targetVolunteerId,
        checkedInAt: new Date(),
        verifiedBy: req.user.id,
        method: 'QR_SCAN',
        status: 'present',
      });
    } catch (err) {
      attendance = {
        _id: memoryStore.generateId('att'),
        event: event._id,
        volunteer: targetVolunteerId,
        checkedInAt: new Date(),
        verifiedBy: req.user.id,
        method: 'QR_SCAN',
        status: 'present',
      };
      memoryStore.attendances.push(attendance);
    }

    // Award hours & badges
    const updatedUser = await awardVolunteerHoursAndBadges(targetVolunteerId, event.hours || 4);

    // Update application status to completed if exists
    try {
      await Application.findOneAndUpdate(
        { event: event._id, volunteer: targetVolunteerId },
        { status: 'completed' }
      );
    } catch (e) {
      const app = memoryStore.applications.find(
        (a) => String(a.event) === String(event._id) && String(a.volunteer) === String(targetVolunteerId)
      );
      if (app) app.status = 'completed';
    }

    res.status(201).json({
      message: `Check-in successful! Awarded ${event.hours || 4} hours to volunteer.`,
      attendance,
      eventTitle: event.title,
      hoursEarned: event.hours || 4,
      totalHours: updatedUser ? updatedUser.totalHours : 4,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during check-in', error: error.message });
  }
};

// @desc    Manual attendance check-in by Organization
// @route   POST /api/attendance/manual
// @access  Private (Organization/Admin)
const manualCheckIn = async (req, res) => {
  try {
    const { eventId, volunteerId, status } = req.body;

    if (!eventId || !volunteerId) {
      return res.status(400).json({ message: 'Event ID and Volunteer ID are required' });
    }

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

    let attendance;
    try {
      attendance = await Attendance.create({
        event: eventId,
        volunteer: volunteerId,
        checkedInAt: new Date(),
        verifiedBy: req.user.id,
        method: 'MANUAL',
        status: status || 'present',
      });
    } catch (err) {
      attendance = {
        _id: memoryStore.generateId('att'),
        event: eventId,
        volunteer: volunteerId,
        checkedInAt: new Date(),
        verifiedBy: req.user.id,
        method: 'MANUAL',
        status: status || 'present',
      };
      memoryStore.attendances.push(attendance);
    }

    if (status !== 'absent') {
      await awardVolunteerHoursAndBadges(volunteerId, event.hours || 4);
    }

    res.status(201).json({ message: 'Manual attendance recorded', attendance });
  } catch (error) {
    res.status(500).json({ message: 'Server error recording manual attendance', error: error.message });
  }
};

// @desc    Get attendance records for an event
// @route   GET /api/attendance/event/:eventId
// @access  Private (Organization/Admin)
const getEventAttendance = async (req, res) => {
  try {
    const { eventId } = req.params;
    let records = [];

    try {
      records = await Attendance.find({ event: eventId })
        .populate('volunteer', 'name email avatar totalHours')
        .sort({ checkedInAt: -1 });
    } catch (e) {
      records = [];
    }

    if (!records || records.length === 0) {
      const raw = memoryStore.attendances.filter((a) => String(a.event) === String(eventId));
      records = raw.map((a) => {
        const vol = memoryStore.users.find((u) => String(u._id) === String(a.volunteer));
        return { ...a, volunteer: vol || { name: 'Volunteer', email: 'vol@example.com' } };
      });
    }

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching event attendance', error: error.message });
  }
};

module.exports = { checkInVolunteer, manualCheckIn, getEventAttendance };
