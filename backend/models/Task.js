const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  // User who created the task
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Task details
  title: {
    type: String,
    required: [true, 'Please add a task title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Please add a task description'],
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  
  location: {
    type: String,
    required: [true, 'Please add a location'],
    trim: true
  },
  
  // Start date and time
  startDate: {
    type: Date,
    required: [true, 'Please add a start date']
  },
  
  startTime: {
    type: String,
    required: [true, 'Please add a start time']
  },
  
  // End date and time (optional)
  endDate: {
    type: Date
  },
  
  endTime: {
    type: String
  },
  
  // Category (optional)
  category: {
    type: String,
    enum: ['cleaning', 'gardening', 'painting', 'moving', 'plumbing', 'electrical', 'assembly', 'delivery', 'pets', 'childcare', 'tutoring', 'tech', 'other', ''],
    default: ''
  },
  
  // Task image (stored as base64 or URL)
  imageUrl: {
    type: String,
    default: null
  },
  
  // Task status
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  }
}, {
  timestamps: true // Adds createdAt and updatedAt fields
});

// Index for faster queries
taskSchema.index({ user: 1, createdAt: -1 });
taskSchema.index({ status: 1 });

module.exports = mongoose.model('Task', taskSchema);

