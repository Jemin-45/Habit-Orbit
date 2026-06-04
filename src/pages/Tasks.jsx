import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Trash2, Edit2, Check, X, Calendar, AlertCircle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getPriorityConfig, formatDate, isOverdue } from '../utils/helpers';

const PRIORITIES = ['low', 'medium', 'high'];

const TaskForm = ({ initial, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState(initial || { title: '', description: '', priority: 'medium', dueDate: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div>
        <label className="text-white/70 text-xs font-medium mb-1.5 block">Title *</label>
        <input autoFocus value={form.title} onChange={set('title')} placeholder="Task title..." className="input-field" required />
      </div>
      <div>
        <label className="text-white/70 text-xs font-medium mb-1.5 block">Description</label>
        <textarea value={form.description} onChange={set('description')} placeholder="Optional description..."
          className="input-field resize-none h-20" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-white/70 text-xs font-medium mb-1.5 block">Priority</label>
          <select value={form.priority} onChange={set('priority')} className="input-field">
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
        </div>
        <div>
          <label className="text-white/70 text-xs font-medium mb-1.5 block">Due Date</label>
          <input type="date" value={form.dueDate ? form.dueDate.split('T')[0] : ''} onChange={set('dueDate')}
            className="input-field" min={new Date().toISOString().split('T')[0]} />
        </div>
      </div>
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
          {loading ? 'Saving...' : (initial?._id ? 'Update Task' : 'Add Task')}
        </button>
      </div>
    </form>
  );
};

const TaskCard = ({ task, onComplete, onEdit, onDelete }) => {
  const pc = getPriorityConfig(task.priority);
  const overdue = isOverdue(task.dueDate);

  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
      className={`flex items-start gap-3 p-4 rounded-xl glass-hover group ${task.status === 'completed' ? 'opacity-60' : ''}`}>
      <button onClick={() => onComplete(task._id)}
        className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 transition-all flex items-center justify-center
          ${task.status === 'completed' ? 'bg-violet-500 border-violet-500' : 'border-white/25 hover:border-violet-500'}`}>
        {task.status === 'completed' && <Check className="w-3 h-3 text-white" />}
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${task.status === 'completed' ? 'line-through text-white/40' : 'text-white'}`}>
          {task.title}
        </p>
        {task.description && <p className="text-white/40 text-xs mt-0.5 truncate">{task.description}</p>}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          <span className={pc.class}>{pc.label}</span>
          {task.dueDate && (
            <span className={`flex items-center gap-1 text-xs ${overdue ? 'text-red-400' : 'text-white/40'}`}>
              {overdue && <AlertCircle className="w-3 h-3" />}
              <Calendar className="w-3 h-3" />
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {task.status !== 'completed' && (
          <button onClick={() => onEdit(task)} className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        )}
        <button onClick={() => onDelete(task._id)} className="w-7 h-7 rounded-lg hover:bg-red-500/20 flex items-center justify-center text-white/40 hover:text-red-400 transition-all">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState({ status: '', priority: '' });

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filter.status) params.set('status', filter.status);
      if (filter.priority) params.set('priority', filter.priority);
      if (search) params.set('search', search);
      const res = await api.get(`/tasks?${params}`);
      setTasks(res.data.data);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    const timer = setTimeout(fetchTasks, 300);
    return () => clearTimeout(timer);
  }, [fetchTasks]);

  const handleAdd = async (form) => {
    setSaving(true);
    try {
      await api.post('/tasks', form);
      toast.success('Task created!');
      setShowModal(false);
      fetchTasks();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      await api.put(`/tasks/${editTask._id}`, form);
      toast.success('Task updated!');
      setEditTask(null);
      fetchTasks();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) { toast.error(err.message); }
  };

  const handleComplete = async (id) => {
    try {
      await api.patch(`/tasks/${id}/toggle`);
      fetchTasks();
    } catch (err) { toast.error(err.message); }
  };

  const pending = tasks.filter(t => t.status === 'pending');
  const completed = tasks.filter(t => t.status === 'completed');

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-white font-bold text-xl">Task Manager</h1>
          <p className="text-white/40 text-sm">{pending.length} pending · {completed.length} completed</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Task
        </motion.button>
      </div>

      {/* Search & Filters */}
      <div className="glass rounded-xl p-3 flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search tasks..." className="input-field pl-9 py-2 text-sm" />
        </div>
        <select value={filter.priority} onChange={e => setFilter(f => ({ ...f, priority: e.target.value }))}
          className="input-field w-auto py-2 text-sm">
          <option value="">All Priorities</option>
          {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
        </select>
        <select value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}
          className="input-field w-auto py-2 text-sm">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
        {(search || filter.priority || filter.status) && (
          <button onClick={() => { setSearch(''); setFilter({ status: '', priority: '' }); }}
            className="text-white/40 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : (
        <>
          {/* Pending */}
          {(!filter.status || filter.status === 'pending') && (
            <div>
              <h2 className="text-white/60 text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                Pending ({pending.length})
              </h2>
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {pending.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="glass rounded-xl p-8 text-center">
                      <Check className="w-8 h-8 text-white/20 mx-auto mb-2" />
                      <p className="text-white/30 text-sm">All caught up! No pending tasks.</p>
                    </motion.div>
                  ) : pending.map(task => (
                    <TaskCard key={task._id} task={task} onComplete={handleComplete} onEdit={t => setEditTask(t)} onDelete={handleDelete} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}

          {/* Completed */}
          {(!filter.status || filter.status === 'completed') && completed.length > 0 && (
            <div>
              <h2 className="text-white/60 text-xs font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-400 inline-block" />
                Completed ({completed.length})
              </h2>
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {completed.map(task => (
                    <TaskCard key={task._id} task={task} onComplete={handleComplete} onEdit={t => setEditTask(t)} onDelete={handleDelete} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Task">
        <TaskForm onSubmit={handleAdd} onCancel={() => setShowModal(false)} loading={saving} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editTask} onClose={() => setEditTask(null)} title="Edit Task">
        {editTask && <TaskForm initial={editTask} onSubmit={handleEdit} onCancel={() => setEditTask(null)} loading={saving} />}
      </Modal>
    </div>
  );
}
