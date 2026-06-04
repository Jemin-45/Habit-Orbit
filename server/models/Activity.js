const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  date: { type: String, required: true }, // YYYY-MM-DD
  completed: { type: Boolean, default: false },
}, { _id: false });

const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  icon: { type: String, default: '⭐' },
  color: { type: String, default: '#8b5cf6' },
  isCustom: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  logs: [logSchema],
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
}, { timestamps: true });

activitySchema.index({ user: 1, isActive: 1 });

module.exports = mongoose.model('Activity', activitySchema);
