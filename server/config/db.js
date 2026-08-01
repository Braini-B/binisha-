const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/volunteer360', {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[Volunteer360 DB] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[Volunteer360 DB Warning] Could not connect to local MongoDB (${error.message}). Running with fallback memory store configuration.`);
  }
};

module.exports = connectDB;
