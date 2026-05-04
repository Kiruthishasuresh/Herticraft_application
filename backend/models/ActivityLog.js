const mongoose = require('mongoose');

// Activity log for admin tracking
const activityLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  action: {
    type: String,
    required: true
  },
  details: {
    type: String,
    default: ''
  },
  entityType: {
    type: String,
    enum: ['user', 'product', 'order', 'review', 'system'],
    default: 'system'
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId
  },
  ipAddress: {
    type: String,
    default: ''
  },
  severity: {
    type: String,
    enum: ['info', 'warning', 'error', 'critical'],
    default: 'info'
  }
}, {
  timestamps: true
});

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ user: 1 });
activityLogSchema.index({ severity: 1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
