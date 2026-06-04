import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Flame, Trophy, Check, Trash2, X } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getTodayString } from '../utils/helpers';

const EMOJI_OPTIONS = ['📚', '💪', '📖', '💻', '🧘', '🏃', '🎨', '🎵', '✍️', '🧗', '🍎', '😴', '🚴', '🧹', '💰'];
const COLOR_OPTIONS = ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6'];

const ActivityCard = ({ activity, today, onToggle, onDelete }) => {
  const todayLog = activity.logs?.find(l => l.date === today);
  const isDone = todayLog?.completed || false;
  const completedDays = activity.logs?.filter(l => l.completed).length || 0;

  return (
    <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
      className={`glass rounded-2xl p-5 relative overflow-hidden transition-all duration-300
        ${isDone ? 'border-violet-500/30' : 'border-white/8 hover:border-white/15'}`}>
      {isDone && <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-indigo-600/5 pointer-events-none" />}

      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
            style={{ background: `${activity.color}20`, border: `1px solid ${activity.color}40` }}>
            {activity.icon}
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm">{activity.name}</h3>
            <p className="text-white/40 text-xs">{completedDays} total days</p>
          </div>
        </div>
        <button onClick={() => onDelete(activity._id)}
          className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Streaks */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 glass rounded-xl p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-orange-400 mb-0.5">
            <Flame className="w-3.5 h-3.5" />
            <span className="text-white font-bold text-sm">{activity.currentStreak}</span>
          </div>
          <p className="text-white/40 text-xs">Current</p>
        </div>
        <div className="flex-1 glass rounded-xl p-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-yellow-400 mb-0.5">
            <Trophy className="w-3.5 h-3.5" />
            <span className="text-white font-bold text-sm">{activity.longestStreak}</span>
          </div>
          <p className="text-white/40 text-xs">Longest</p>
        </div>
      </div>

      {/* Toggle button */}
      <motion.button whileTap={{ scale: 0.97 }} onClick={() => onToggle(activity._id, !isDone)}
        className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2
          ${isDone
            ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30 hover:bg-violet-500/30'
            : 'glass text-white/60 hover:text-white hover:border-white/20'}`}>
        {isDone ? (
          <><Check className="w-4 h-4" /> Done Today</>
        ) : (
          'Mark as Done'
        )}
      </motion.button>
    </motion.div>
  );
};

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newActivity, setNewActivity] = useState({ name: '', icon: '⭐', color: '#8b5cf6' });
  const [saving, setSaving] = useState(false);
  const today = getTodayString();

  const fetchActivities = useCallback(async () => {
    try {
      const res = await api.get('/activities');
      setActivities(res.data.data);
    } catch (err) {
      toast.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchActivities(); }, [fetchActivities]);

  const handleToggle = async (id, completed) => {
    try {
      const res = await api.patch(`/activities/${id}/log`, { date: today, completed });
      setActivities(acts => acts.map(a => a._id === id ? res.data.data : a));
      if (completed) toast.success('Activity logged! 🎯');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newActivity.name.trim()) return;
    setSaving(true);
    try {
      await api.post('/activities', newActivity);
      toast.success('Activity created!');
      setShowModal(false);
      setNewActivity({ name: '', icon: '⭐', color: '#8b5cf6' });
      fetchActivities();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this activity?')) return;
    try {
      await api.delete(`/activities/${id}`);
      toast.success('Activity removed');
      fetchActivities();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const completedToday = activities.filter(a => a.logs?.some(l => l.date === today && l.completed)).length;
  const progressPct = activities.length ? Math.round((completedToday / activities.length) * 100) : 0;

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-white font-bold text-xl">Activity Tracker</h1>
          <p className="text-white/40 text-sm">{completedToday} of {activities.length} done today</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Custom Activity
        </motion.button>
      </div>

      {/* Progress bar */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-white/60 text-sm">Today's Progress</span>
          <span className="text-white font-bold text-sm">{progressPct}%</span>
        </div>
        <div className="h-2.5 bg-white/8 rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />
        </div>
        <p className="text-white/30 text-xs mt-2">
          {progressPct === 100 ? '🎉 Perfect day! All activities done!' :
            `${activities.length - completedToday} remaining`}
        </p>
      </div>

      {/* Activity grid */}
      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 group">
          {activities.map((activity, i) => (
            <ActivityCard key={activity._id} activity={activity} today={today}
              onToggle={handleToggle} onDelete={handleDelete} />
          ))}
          {activities.length === 0 && (
            <div className="col-span-full glass rounded-2xl p-12 text-center">
              <p className="text-white/30 text-sm">No activities yet. Add your first one!</p>
            </div>
          )}
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Custom Activity">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="text-white/70 text-xs font-medium mb-1.5 block">Activity Name</label>
            <input autoFocus value={newActivity.name}
              onChange={e => setNewActivity(f => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Yoga, Swimming..." className="input-field" required />
          </div>
          <div>
            <label className="text-white/70 text-xs font-medium mb-2 block">Icon</label>
            <div className="flex flex-wrap gap-2">
              {EMOJI_OPTIONS.map(emoji => (
                <button key={emoji} type="button"
                  onClick={() => setNewActivity(f => ({ ...f, icon: emoji }))}
                  className={`w-9 h-9 rounded-xl text-lg transition-all flex items-center justify-center
                    ${newActivity.icon === emoji ? 'bg-violet-500/30 border border-violet-500' : 'glass hover:border-white/20'}`}>
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-white/70 text-xs font-medium mb-2 block">Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_OPTIONS.map(color => (
                <button key={color} type="button"
                  onClick={() => setNewActivity(f => ({ ...f, color }))}
                  className={`w-7 h-7 rounded-lg transition-all ${newActivity.color === color ? 'ring-2 ring-white ring-offset-1 ring-offset-transparent scale-110' : ''}`}
                  style={{ background: color }} />
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 disabled:opacity-50">
              {saving ? 'Adding...' : 'Add Activity'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
