const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  action: {
    type: String,
    required: true,
    enum: [
      'user_created',
      'user_blocked',
      'user_unblocked',
      'task_created',
      'task_updated',
      'task_deleted',
      'request_sent',
      'request_accepted',
      'request_rejected',
      'payment_completed',
      'rating_submitted'
    ]
  },
  details: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ user: 1 });
activityLogSchema.index({ action: 1 });


console.log("ActivityLog schema loaded");
module.exports = mongoose.model('ActivityLog', activityLogSchema);
