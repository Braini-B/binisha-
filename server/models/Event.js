const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Environment', 'Education', 'Health', 'Disaster Relief', 'Animal Welfare', 'Community', 'Technology'],
      default: 'Community',
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
    },
    isRemote: {
      type: Boolean,
      default: false,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      default: '09:00 AM',
    },
    endTime: {
      type: String,
      default: '05:00 PM',
    },
    hours: {
      type: Number,
      required: [true, 'Volunteer hours credit is required'],
      default: 4,
    },
    capacity: {
      type: Number,
      required: [true, 'Max capacity is required'],
      default: 20,
    },
    registeredCount: {
      type: Number,
      default: 0,
    },
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requiredSkills: [
      {
        type: String,
      },
    ],
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&auto=format&fit=crop&q=80',
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    checkInCode: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Event', eventSchema);
