const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'volunteer360_super_secret_jwt_key_hackathon_2026');

      // Fetch user from DB or use decoded payload in memory fallback
      try {
        req.user = await User.findById(decoded.id).select('-password');
      } catch (err) {
        req.user = decoded;
      }

      if (!req.user) {
        req.user = decoded;
      }

      return next();
    } catch (error) {
      console.error('[Auth Middleware] Invalid token error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
