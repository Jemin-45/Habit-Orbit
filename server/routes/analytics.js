const express = require('express');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);

// GET /api/analytics/overview
router.get('/overview', async (req, res) => {
  try {
    const uid = req.user._id;
    const today = new Date().toISOString().split('T')[0];

    const [totalTasks, completedTasks, pendingTasks, activities] = await Promise.all([
      Task.countDocuments({ user: uid }),
      Task.countDocuments({ user: uid, status: 'completed' }),
      Task.countDocuments({ user: uid, status: 'pending' }),
      Activity.find({ user: uid, isActive: true }),
    ]);

    const todayCompleted = await Task.countDocuments({
      user: uid, status: 'completed',
      completedAt: { $gte: new Date(today), $lt: new Date(new Date(today).setDate(new Date(today).getDate() + 1)) }
    });

    const maxStreak = activities.reduce((max, a) => Math.max(max, a.currentStreak), 0);
    const todayActivities = activities.filter(a => a.logs.some(l => l.date === today && l.completed)).length;
    const productivityScore = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    res.json({
      success: true, data: {
        totalTasks, completedTasks, pendingTasks, todayCompleted,
        currentStreak: maxStreak, productivityScore,
        todayActivities, totalActivities: activities.length,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/weekly — last 7 days task completions
router.get('/weekly', async (req, res) => {
  try {
    const uid = req.user._id;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = new Date(d.setHours(0, 0, 0, 0));
      const end = new Date(d.setHours(23, 59, 59, 999));
      const count = await Task.countDocuments({ user: uid, status: 'completed', completedAt: { $gte: start, $lte: end } });
      days.push({ day: start.toLocaleDateString('en', { weekday: 'short' }), date: start.toISOString().split('T')[0], completed: count });
    }
    res.json({ success: true, data: days });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/monthly — last 30 days grouped by week
router.get('/monthly', async (req, res) => {
  try {
    const uid = req.user._id;
    const weeks = [];
    for (let w = 3; w >= 0; w--) {
      const start = new Date();
      start.setDate(start.getDate() - (w + 1) * 7);
      const end = new Date();
      end.setDate(end.getDate() - w * 7);
      const [completed, total] = await Promise.all([
        Task.countDocuments({ user: uid, status: 'completed', completedAt: { $gte: start, $lt: end } }),
        Task.countDocuments({ user: uid, createdAt: { $gte: start, $lt: end } }),
      ]);
      weeks.push({ week: `W${4 - w}`, completed, total, pending: total - completed });
    }
    res.json({ success: true, data: weeks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/activities — activity completion breakdown
router.get('/activities', async (req, res) => {
  try {
    const activities = await Activity.find({ user: req.user._id, isActive: true });
    const data = activities.map(a => ({
      name: a.name, icon: a.icon, color: a.color,
      totalDays: a.logs.filter(l => l.completed).length,
      currentStreak: a.currentStreak,
      longestStreak: a.longestStreak,
    }));
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/heatmap — last 90 days task completions
router.get('/heatmap', async (req, res) => {
  try {
    const uid = req.user._id;
    const heatmap = [];
    for (let i = 89; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = new Date(d.setHours(0, 0, 0, 0));
      const end = new Date(d.setHours(23, 59, 59, 999));
      const count = await Task.countDocuments({ user: uid, status: 'completed', completedAt: { $gte: start, $lte: end } });
      heatmap.push({ date: start.toISOString().split('T')[0], count });
    }
    res.json({ success: true, data: heatmap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
