import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Flame, TrendingUp, Plus, ArrowRight, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getGreeting, formatDate, getPriorityConfig } from '../utils/helpers';
import api from '../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Modal from '../components/common/Modal';

const StatCard = ({ icon: Icon, label, value, sub, gradient, delay = 0 }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="stat-card">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    <p className="text-white/50 text-xs font-medium mb-1">{label}</p>
    <p className="text-white text-2xl font-bold">{value}</p>
    {sub && <p className="text-white/40 text-xs mt-1">{sub}</p>}
  </motion.div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickTask, setQuickTask] = useState({ title: '', priority: 'medium' });
  const [adding, setAdding] = useState(false);

  const fetchData = async () => {
    try {
      const [statsRes, tasksRes] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/tasks?status=pending'),
      ]);
      setStats(statsRes.data.data);
      setRecentTasks(tasksRes.data.data.slice(0, 5));
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTask.title.trim()) return;
    setAdding(true);
    try {
      await api.post('/tasks', quickTask);
      toast.success('Task added! ✅');
      setQuickTask({ title: '', priority: 'medium' });
      setShowQuickAdd(false);
      fetchData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  };

  const completeTask = async (id) => {
    try {
      await api.patch(`/tasks/${id}/toggle`);
      fetchData();
      toast.success('Task completed! 🎉');
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <LoadingSpinner size="lg" />
    </div>
  );

  const today = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Welcome banner */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 via-indigo-600/5 to-transparent pointer-events-none" />
        <div className="absolute -top-8 -right-8 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl" />
        <div className="relative">
          <p className="text-white/50 text-sm">{today}</p>
          <h1 className="text-white text-2xl font-bold mt-1">
            {getGreeting()}, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-white/50 text-sm mt-2">
            {stats?.todayCompleted > 0
              ? `You've completed ${stats.todayCompleted} task${stats.todayCompleted > 1 ? 's' : ''} today. Keep it up!`
              : "Let's make today productive. Add your first task!"}
          </p>
        </div>
        <motion.button whileTap={{ scale: 0.97 }} onClick={() => setShowQuickAdd(true)}
          className="btn-primary mt-4 flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Quick Add Task
        </motion.button>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckCircle2} label="Completed Tasks" value={stats?.completedTasks ?? 0}
          sub={`${stats?.todayCompleted ?? 0} today`} gradient="from-violet-500 to-indigo-600" delay={0.1} />
        <StatCard icon={Clock} label="Pending Tasks" value={stats?.pendingTasks ?? 0}
          sub="needs attention" gradient="from-amber-500 to-orange-500" delay={0.15} />
        <StatCard icon={Flame} label="Current Streak" value={`${stats?.currentStreak ?? 0}🔥`}
          sub="days in a row" gradient="from-red-500 to-rose-600" delay={0.2} />
        <StatCard icon={TrendingUp} label="Productivity" value={`${stats?.productivityScore ?? 0}%`}
          sub="completion rate" gradient="from-emerald-500 to-teal-600" delay={0.25} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Pending tasks */}
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold text-sm">Pending Tasks</h2>
              <Link to="/tasks" className="text-violet-400 hover:text-violet-300 text-xs flex items-center gap-1 transition-colors">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2">
              {recentTasks.length === 0 ? (
                <div className="text-center py-8">
                  <Star className="w-8 h-8 text-white/20 mx-auto mb-2" />
                  <p className="text-white/30 text-sm">No pending tasks. Great job!</p>
                </div>
              ) : recentTasks.map((task, i) => {
                const pc = getPriorityConfig(task.priority);
                return (
                  <motion.div key={task._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all group">
                    <button onClick={() => completeTask(task._id)}
                      className="w-5 h-5 rounded-full border-2 border-white/20 hover:border-violet-500 flex-shrink-0 transition-colors group-hover:border-violet-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate">{task.title}</p>
                      {task.dueDate && (
                        <p className="text-white/40 text-xs mt-0.5">{formatDate(task.dueDate)}</p>
                      )}
                    </div>
                    <span className={pc.class}>{pc.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Today's Activities summary */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
          className="glass rounded-2xl p-5">
          <h2 className="text-white font-semibold text-sm mb-4">Today's Activities</h2>
          <div className="flex flex-col items-center justify-center h-32">
            <div className="relative w-24 h-24">
              <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="url(#grad)" strokeWidth="3"
                  strokeDasharray={`${stats?.totalActivities ? (stats.todayActivities / stats.totalActivities) * 100 : 0} 100`}
                  strokeLinecap="round" />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-white text-xl font-bold">{stats?.todayActivities ?? 0}</span>
                <span className="text-white/40 text-xs">/{stats?.totalActivities ?? 0}</span>
              </div>
            </div>
            <p className="text-white/50 text-xs mt-3">Activities completed today</p>
          </div>
          <Link to="/activities" className="btn-secondary w-full text-center text-xs py-2 mt-2 block">
            Manage Activities
          </Link>
        </motion.div>
      </div>

      {/* Quick Add Modal */}
      <Modal isOpen={showQuickAdd} onClose={() => setShowQuickAdd(false)} title="Quick Add Task">
        <form onSubmit={handleQuickAdd} className="space-y-4">
          <div>
            <label className="text-white/70 text-xs font-medium mb-1.5 block">Task Title</label>
            <input autoFocus value={quickTask.title}
              onChange={e => setQuickTask(f => ({ ...f, title: e.target.value }))}
              placeholder="What do you need to do?" className="input-field" required />
          </div>
          <div>
            <label className="text-white/70 text-xs font-medium mb-1.5 block">Priority</label>
            <select value={quickTask.priority}
              onChange={e => setQuickTask(f => ({ ...f, priority: e.target.value }))}
              className="input-field">
              <option value="low">🟢 Low</option>
              <option value="medium">🟡 Medium</option>
              <option value="high">🔴 High</option>
            </select>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowQuickAdd(false)} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={adding} className="btn-primary flex-1 disabled:opacity-50">
              {adding ? 'Adding...' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
