const express = require('express');
const Activity = require('../models/Activity');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);

const recalcStreak = (logs) => {
  const today = new Date().toISOString().split('T')[0];
  const sorted = logs.filter(l => l.completed).map(l => l.date).sort().reverse();
  if (!sorted.length) return { currentStreak: 0, longestStreak: 0 };

  let current = 0, longest = 0, streak = 0;
  let check = today;

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    if (sorted.includes(ds)) { streak++; if (i === 0 || i <= current + 1) current = streak; }
    else if (i === 0) break;
    else break;
    longest = Math.max(longest, streak);
  }

  // Recalculate properly
  let curr = 0, long = 0, tempStreak = 0;
  const todayObj = new Date(today);
  for (let i = 0; i < 365; i++) {
    const d = new Date(todayObj);
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().split('T')[0];
    if (sorted.includes(ds)) {
      tempStreak++;
      long = Math.max(long, tempStreak);
      if (i === 0 || curr > 0) curr = tempStreak;
    } else {
      if (i === 0) { tempStreak = 0; }
      else { long = Math.max(long, tempStreak); if (curr === 0 && i === 1) { /* yesterday missing, curr stays 0 */ } break; }
    }
  }
  return { currentStreak: curr, longestStreak: long };
};

// GET all activities
router.get('/', async (req, res) => {
  try {
    const activities = await Activity.find({ user: req.user._id, isActive: true });
    res.json({ success: true, data: activities });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST create custom activity
router.post('/', async (req, res) => {
  try {
    const { name, icon, color } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name required' });
    const activity = await Activity.create({ user: req.user._id, name, icon: icon || '⭐', color: color || '#8b5cf6', isCustom: true });
    res.status(201).json({ success: true, data: activity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH log activity for a date
router.patch('/:id/log', async (req, res) => {
  try {
    const { date, completed } = req.body;
    const today = date || new Date().toISOString().split('T')[0];
    const activity = await Activity.findOne({ _id: req.params.id, user: req.user._id });
    if (!activity) return res.status(404).json({ success: false, message: 'Activity not found' });

    const logIdx = activity.logs.findIndex(l => l.date === today);
    if (logIdx >= 0) activity.logs[logIdx].completed = completed !== undefined ? completed : !activity.logs[logIdx].completed;
    else activity.logs.push({ date: today, completed: completed !== undefined ? completed : true });

    const { currentStreak, longestStreak } = recalcStreak(activity.logs);
    activity.currentStreak = currentStreak;
    activity.longestStreak = longestStreak;
    await activity.save();
    res.json({ success: true, data: activity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE activity
router.delete('/:id', async (req, res) => {
  try {
    await Activity.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isActive: false });
    res.json({ success: true, message: 'Activity removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
