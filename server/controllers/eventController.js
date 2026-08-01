const Event = require('../models/Event');
const { memoryStore } = require('../utils/memoryStore');

// Helper to generate check-in code
const generateCheckInCode = (title) => {
  const prefix = title.replace(/[^a-zA-Z0-9]/g, '').substring(0, 4).toUpperCase() || 'VOL';
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}-2026-${num}`;
};

// @desc    Get all events with filters
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { search, category, location, isRemote, status } = req.query;

    let dbEvents = [];
    try {
      let query = {};
      if (category && category !== 'All') {
        query.category = category;
      }
      if (isRemote === 'true') {
        query.isRemote = true;
      }
      if (status) {
        query.status = status;
      }
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { location: { $regex: search, $options: 'i' } },
        ];
      }
      dbEvents = await Event.find(query).populate('organization', 'name organizationName avatar verified').sort({ date: 1 });
    } catch (e) {
      dbEvents = [];
    }

    if (!dbEvents || dbEvents.length === 0) {
      // Memory Store fallback
      let filtered = [...memoryStore.events];

      if (category && category !== 'All') {
        filtered = filtered.filter((e) => e.category === category);
      }
      if (isRemote === 'true') {
        filtered = filtered.filter((e) => e.isRemote === true);
      }
      if (status) {
        filtered = filtered.filter((e) => e.status === status);
      }
      if (search) {
        const s = search.toLowerCase();
        filtered = filtered.filter(
          (e) =>
            e.title.toLowerCase().includes(s) ||
            e.description.toLowerCase().includes(s) ||
            e.location.toLowerCase().includes(s)
        );
      }

      dbEvents = filtered;
    }

    res.json(dbEvents);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching events', error: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    let event = null;

    try {
      event = await Event.findById(id).populate('organization', 'name organizationName avatar bio phone email website verified');
    } catch (e) {
      event = memoryStore.events.find((evt) => String(evt._id) === String(id));
    }

    if (!event) {
      event = memoryStore.events.find((evt) => String(evt._id) === String(id));
    }

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching event details', error: error.message });
  }
};

// @desc    Create new event (Organization only)
// @route   POST /api/events
// @access  Private (Organization/Admin)
const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      location,
      isRemote,
      date,
      startTime,
      endTime,
      hours,
      capacity,
      requiredSkills,
      image,
    } = req.body;

    if (!title || !description || !location || !date) {
      return res.status(400).json({ message: 'Title, description, location, and date are required' });
    }

    const checkInCode = generateCheckInCode(title);

    let newEvent;
    try {
      newEvent = await Event.create({
        title,
        description,
        category: category || 'Community',
        location,
        isRemote: isRemote || false,
        date: new Date(date),
        startTime: startTime || '09:00 AM',
        endTime: endTime || '05:00 PM',
        hours: Number(hours) || 4,
        capacity: Number(capacity) || 20,
        registeredCount: 0,
        organization: req.user.id,
        requiredSkills: Array.isArray(requiredSkills)
          ? requiredSkills
          : (requiredSkills ? requiredSkills.split(',').map((s) => s.trim()) : []),
        image: image || 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&auto=format&fit=crop&q=80',
        status: 'upcoming',
        checkInCode,
      });
    } catch (err) {
      // Memory Store Fallback
      newEvent = {
        _id: memoryStore.generateId('evt'),
        title,
        description,
        category: category || 'Community',
        location,
        isRemote: isRemote || false,
        date: new Date(date),
        startTime: startTime || '09:00 AM',
        endTime: endTime || '05:00 PM',
        hours: Number(hours) || 4,
        capacity: Number(capacity) || 20,
        registeredCount: 0,
        organization: req.user.id,
        organizationName: req.user.organizationName || req.user.name || 'Partner Organization',
        requiredSkills: Array.isArray(requiredSkills)
          ? requiredSkills
          : (requiredSkills ? requiredSkills.split(',').map((s) => s.trim()) : []),
        image: image || 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&auto=format&fit=crop&q=80',
        status: 'upcoming',
        checkInCode,
        createdAt: new Date(),
      };
      memoryStore.events.unshift(newEvent);
    }

    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating event', error: error.message });
  }
};

// @desc    Get organization events
// @route   GET /api/events/organization/my-events
// @access  Private (Organization/Admin)
const getMyOrganizationEvents = async (req, res) => {
  try {
    let events = [];
    try {
      events = await Event.find({ organization: req.user.id }).sort({ createdAt: -1 });
    } catch (e) {
      events = memoryStore.events.filter((e) => String(e.organization) === String(req.user.id));
    }

    if (!events || events.length === 0) {
      events = memoryStore.events.filter((e) => String(e.organization) === String(req.user.id));
    }

    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching organization events', error: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Organization/Admin)
const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    let event;

    try {
      event = await Event.findById(id);
    } catch (e) {
      event = memoryStore.events.find((e) => String(e._id) === String(id));
    }

    if (!event) {
      event = memoryStore.events.find((e) => String(e._id) === String(id));
    }

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (String(event.organization) !== String(req.user.id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this event' });
    }

    Object.assign(event, req.body);

    if (event.save && typeof event.save === 'function') {
      try {
        await event.save();
      } catch (err) {}
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating event', error: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Organization/Admin)
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    let event;

    try {
      event = await Event.findById(id);
      if (event) {
        await event.deleteOne();
      }
    } catch (e) {
      const idx = memoryStore.events.findIndex((e) => String(e._id) === String(id));
      if (idx !== -1) {
        memoryStore.events.splice(idx, 1);
      }
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting event', error: error.message });
  }
};

module.exports = { getEvents, getEventById, createEvent, getMyOrganizationEvents, updateEvent, deleteEvent };
