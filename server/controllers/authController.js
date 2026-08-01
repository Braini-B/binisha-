const User = require('../models/User');
const { memoryStore } = require('../utils/memoryStore');
const { generateToken, hashPassword, comparePassword, findUserByEmail, findUserById } = require('../services/authService');

// @desc    Register a Volunteer
// @route   POST /api/auth/register/volunteer
// @access  Public
const registerVolunteer = async (req, res) => {
  try {
    const { name, email, phone, password, skills, interests } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Full Name, Email, and Password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existingUser = await findUserByEmail(cleanEmail);

    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists' });
    }

    const hashedPassword = await hashPassword(password);
    const formattedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
      ? skills.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const formattedInterests = Array.isArray(interests)
      ? interests
      : typeof interests === 'string'
      ? interests.split(',').map((i) => i.trim()).filter(Boolean)
      : [];

    let newUser;
    try {
      newUser = await User.create({
        name,
        email: cleanEmail,
        password: hashedPassword,
        phone: phone || '',
        role: 'volunteer',
        skills: formattedSkills,
        interests: formattedInterests,
        totalHours: 0,
        badges: [],
      });
    } catch (dbError) {
      // Memory Store fallback
      newUser = {
        _id: memoryStore.generateId('usr_vol'),
        name,
        email: cleanEmail,
        password: hashedPassword,
        phone: phone || '',
        role: 'volunteer',
        skills: formattedSkills,
        interests: formattedInterests,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
        totalHours: 0,
        badges: [],
        createdAt: new Date(),
      };
      memoryStore.users.push(newUser);
    }

    const token = generateToken(newUser._id, newUser.role, newUser.name, newUser.email);

    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      avatar: newUser.avatar,
      skills: newUser.skills || [],
      interests: newUser.interests || [],
      totalHours: newUser.totalHours || 0,
      badges: newUser.badges || [],
      token,
    });
  } catch (error) {
    console.error('[Volunteer Register Error]:', error);
    res.status(500).json({ message: 'Server error during volunteer registration', error: error.message });
  }
};

// @desc    Register an Organization
// @route   POST /api/auth/register/organization
// @access  Public
const registerOrganization = async (req, res) => {
  try {
    const { organizationName, organizationType, email, phone, address, description, password } = req.body;

    if (!organizationName || !email || !password) {
      return res.status(400).json({ message: 'Organization Name, Email, and Password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existingUser = await findUserByEmail(cleanEmail);

    if (existingUser) {
      return res.status(400).json({ message: 'An organization with this email already exists' });
    }

    const hashedPassword = await hashPassword(password);

    let newOrg;
    try {
      newOrg = await User.create({
        name: organizationName,
        email: cleanEmail,
        password: hashedPassword,
        phone: phone || '',
        role: 'organization',
        organizationName,
        organizationType: organizationType || 'NGO',
        address: address || '',
        description: description || '',
        verified: true,
      });
    } catch (dbError) {
      // Memory Store fallback
      newOrg = {
        _id: memoryStore.generateId('usr_org'),
        name: organizationName,
        email: cleanEmail,
        password: hashedPassword,
        phone: phone || '',
        role: 'organization',
        organizationName,
        organizationType: organizationType || 'NGO',
        address: address || '',
        description: description || '',
        avatar: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=300&auto=format&fit=crop&q=80',
        verified: true,
        createdAt: new Date(),
      };
      memoryStore.users.push(newOrg);
    }

    const token = generateToken(newOrg._id, newOrg.role, newOrg.name, newOrg.email);

    res.status(201).json({
      _id: newOrg._id,
      name: newOrg.name,
      email: newOrg.email,
      phone: newOrg.phone,
      role: newOrg.role,
      avatar: newOrg.avatar,
      organizationName: newOrg.organizationName,
      organizationType: newOrg.organizationType,
      address: newOrg.address,
      description: newOrg.description,
      verified: newOrg.verified,
      token,
    });
  } catch (error) {
    console.error('[Organization Register Error]:', error);
    res.status(500).json({ message: 'Server error during organization registration', error: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await findUserByEmail(cleanEmail);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user._id, user.role, user.name, user.email);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      avatar: user.avatar,
      skills: user.skills || [],
      interests: user.interests || [],
      totalHours: user.totalHours || 0,
      badges: user.badges || [],
      organizationName: user.organizationName || '',
      organizationType: user.organizationType || '',
      address: user.address || '',
      description: user.description || '',
      verified: user.verified || false,
      token,
    });
  } catch (error) {
    console.error('[Login Error]:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User profile not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile', error: error.message });
  }
};

module.exports = {
  registerVolunteer,
  registerOrganization,
  loginUser,
  getMe,
};
