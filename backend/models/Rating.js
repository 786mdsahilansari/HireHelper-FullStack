const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true // The person who gave the rating (usually Task Owner)
  },
  helper: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true // The person who received the rating
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  review: {
    type: String,
    required: true,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Avoid multiple ratings for the same task
ratingSchema.index({ task: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Rating', ratingSchema);
