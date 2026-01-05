const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  startDate: {
    type: Date,
    required: true,
    validate: {
      validator: function(date) {
        // Start date must be today or later
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return date >= today;
      },
      message: 'Start date must be today or later'
    }
  },
  endDate: {
    type: Date,
    required: true,
    validate: {
      validator: function(date) {
        // End date must be after start date
        return date > this.startDate;
      },
      message: 'End date must be after start date'
    }
  },
  manager: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  teamMembers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed', 'on_hold'],
    default: 'not_started'
  },
  // New fields for status tracking
  statusPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  statusUpdatedBy: {
    type: String
  },
  statusUpdatedAt: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Project', projectSchema);