const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    phone: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['volunteer', 'organization'],
      required: [true, 'Role is required'],
      default: 'volunteer',
    },
    avatar: {
      type: String,
      default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    },
    bio: {
      type: String,
      default: '',
    },
    // Volunteer specific fields
    skills: [
      {
        type: String,
      },
    ],
    interests: [
      {
        type: String,
      },
    ],
    totalHours: {
      type: Number,
      default: 0,
    },
    badges: [
      {
        name: String,
        earnedAt: { type: Date, default: Date.now },
        icon: String,
      },
    ],
    // Organization specific fields
    organizationName: {
      type: String,
      default: '',
    },
    organizationType: {
      type: String,
      enum: ['NGO', 'NPO', 'Education', 'Corporate', 'Community Group', 'Other', ''],
      default: 'NGO',
    },
    address: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    website: {
      type: String,
      default: '',
    },
    verified: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
