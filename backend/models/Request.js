const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  // The task being requested
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  
  // Owner of the task (for faster queries)
  taskOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Person who wants to help (applicant)
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Status of the request
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'cancelled'],
    default: 'pending'
  },
  
  // Optional message from applicant
  message: {
    type: String,
    maxlength: [500, 'Message cannot be more than 500 characters'],
    default: ''
  },
  
  // Optional rejection reason from task owner
  rejectionReason: {
    type: String,
    maxlength: [200, 'Rejection reason cannot be more than 200 characters']
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Compound index to prevent duplicate requests
// A user can only request to help on a task once
requestSchema.index({ task: 1, applicant: 1 }, { unique: true });

// Index for faster queries
requestSchema.index({ taskOwner: 1, status: 1 });
requestSchema.index({ applicant: 1, status: 1 });

module.exports = mongoose.model('Request', requestSchema);



