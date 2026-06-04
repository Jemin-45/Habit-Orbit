const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  content: { type: String, required: true, maxlength: 10000 },
  type: { type: String, enum: ['quick', 'journal'], default: 'quick' },
  color: { type: String, default: '#8b5cf6' },
  date: { type: String, default: () => new Date().toISOString().split('T')[0] },
  isPinned: { type: Boolean, default: false },
}, { timestamps: true });

noteSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Note', noteSchema);
