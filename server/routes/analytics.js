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
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalTasks, completedTasks, pendingTasks, todayCompleted, activities] = await Promise.all([
      Task.countDocuments({ user: uid }),
      Task.countDocuments({ user: uid, status: 'completed' }),
      Task.countDocuments({ user: uid, status: 'pending' }),
      Task.countDocuments({
        user: uid, status: 'completed',
        completedAt: { $gte: today, $lt: tomorrow }
      }),
      Activity.find({ user: uid, isActive: true }),
    ]);

    const todayStr = today.toISOString().split('T')[0];
    const maxStreak = activities.reduce((max, a) => Math.max(max, a.currentStreak), 0);
    const todayActivities = activities.filter(a => a.logs.some(l => l.date === todayStr && l.completed)).length;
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

// GET /api/analytics/weekly — last 7 days task completions (single aggregation)
router.get('/weekly', async (req, res) => {
  try {
    const uid = req.user._id;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);

    // Single aggregation instead of 7 separate queries
    const results = await Task.aggregate([
      {
        $match: {
          user: uid,
          status: 'completed',
          completedAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$completedAt' }
          },
          completed: { $sum: 1 }
        }
      }
    ]);

    // Build a map of date -> count
    const countMap = {};
    results.forEach(r => { countMap[r._id] = r.completed; });

    // Fill in all 7 days
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        day: d.toLocaleDateString('en', { weekday: 'short' }),
        date: dateStr,
        completed: countMap[dateStr] || 0
      });
    }
    res.json({ success: true, data: days });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/analytics/monthly — last 30 days grouped by week (single aggregation)
router.get('/monthly', async (req, res) => {
  try {
    const uid = req.user._id;
    const now = new Date();

    // Calculate week boundaries
    const weekBounds = [];
    for (let w = 3; w >= 0; w--) {
      const start = new Date(now);
      start.setDate(start.getDate() - (w + 1) * 7);
      start.setHours(0, 0, 0, 0);
      const end = new Date(now);
      end.setDate(end.getDate() - w * 7);
      end.setHours(23, 59, 59, 999);
      weekBounds.push({ start, end, label: `W${4 - w}` });
    }

    const overallStart = weekBounds[0].start;

    // Two aggregations instead of 8 separate queries
    const [completedResults, totalResults] = await Promise.all([
      Task.aggregate([
        { $match: { user: uid, status: 'completed', completedAt: { $gte: overallStart } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } }, count: { $sum: 1 } } }
      ]),
      Task.aggregate([
        { $match: { user: uid, createdAt: { $gte: overallStart } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }
      ])
    ]);

    // Build weeks data
    const weeks = weekBounds.map(wb => {
      let completed = 0;
      let total = 0;
      completedResults.forEach(r => {
        const d = new Date(r._id);
        if (d >= wb.start && d < wb.end) completed += r.count;
      });
      totalResults.forEach(r => {
        const d = new Date(r._id);
        if (d >= wb.start && d < wb.end) total += r.count;
      });
      return { week: wb.label, completed, total, pending: total - completed };
    });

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

// GET /api/analytics/heatmap — last 90 days task completions (single aggregation)
router.get('/heatmap', async (req, res) => {
  try {
    const uid = req.user._id;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 89);
    startDate.setHours(0, 0, 0, 0);

    // Single aggregation instead of 90 separate queries
    const results = await Task.aggregate([
      {
        $match: {
          user: uid,
          status: 'completed',
          completedAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$completedAt' }
          },
          count: { $sum: 1 }
        }
      }
    ]);

    // Build a map of date -> count
    const countMap = {};
    results.forEach(r => { countMap[r._id] = r.count; });

    // Fill in all 90 days
    const heatmap = [];
    for (let i = 89; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dateStr = d.toISOString().split('T')[0];
      heatmap.push({ date: dateStr, count: countMap[dateStr] || 0 });
    }
    res.json({ success: true, data: heatmap });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
