import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit2, Pin, BookOpen, Zap } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatDate, truncate } from '../utils/helpers';

const NOTE_COLORS = ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

const NoteCard = ({ note, onEdit, onDelete, onPin }) => (
  <motion.div layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
    className="glass rounded-2xl p-5 relative group cursor-pointer hover:border-white/15 transition-all"
    style={{ borderTopColor: note.color, borderTopWidth: '3px' }}>
    <div className="flex items-start justify-between mb-2">
      <div className="flex items-center gap-2">
        {note.type === 'journal' ? (
          <BookOpen className="w-3.5 h-3.5 text-white/40" />
        ) : (
          <Zap className="w-3.5 h-3.5 text-white/40" />
        )}
        <span className="text-white/40 text-xs capitalize">{note.type}</span>
        {note.isPinned && <Pin className="w-3 h-3 text-violet-400" />}
      </div>
      <span className="text-white/30 text-xs">{formatDate(note.date)}</span>
    </div>
    <h3 className="text-white font-semibold text-sm mb-2 line-clamp-1">{note.title}</h3>
    <p className="text-white/50 text-xs leading-relaxed line-clamp-3">{note.content}</p>
    <div className="flex items-center gap-1 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
      <button onClick={() => onPin(note)} className="text-xs text-white/40 hover:text-violet-400 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/5 transition-all">
        <Pin className="w-3 h-3" /> {note.isPinned ? 'Unpin' : 'Pin'}
      </button>
      <button onClick={() => onEdit(note)} className="text-xs text-white/40 hover:text-white flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-white/5 transition-all ml-auto">
        <Edit2 className="w-3 h-3" />
      </button>
      <button onClick={() => onDelete(note._id)} className="text-xs text-white/40 hover:text-red-400 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-red-500/10 transition-all">
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  </motion.div>
);

const NoteForm = ({ initial, onSubmit, onCancel, loading }) => {
  const [form, setForm] = useState(initial || { title: '', content: '', type: 'quick', color: '#8b5cf6' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div>
        <label className="text-white/70 text-xs font-medium mb-1.5 block">Title</label>
        <input autoFocus value={form.title} onChange={set('title')} placeholder="Note title..." className="input-field" required />
      </div>
      <div>
        <label className="text-white/70 text-xs font-medium mb-1.5 block">Content</label>
        <textarea value={form.content} onChange={set('content')} placeholder="Write your note..."
          className="input-field resize-none h-36" required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-white/70 text-xs font-medium mb-1.5 block">Type</label>
          <select value={form.type} onChange={set('type')} className="input-field">
            <option value="quick">⚡ Quick Note</option>
            <option value="journal">📖 Journal Entry</option>
          </select>
        </div>
        <div>
          <label className="text-white/70 text-xs font-medium mb-2 block">Color</label>
          <div className="flex gap-1.5 flex-wrap">
            {NOTE_COLORS.map(c => (
              <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                className={`w-6 h-6 rounded-lg transition-all ${form.color === c ? 'ring-2 ring-white scale-110' : ''}`}
                style={{ background: c }} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        <button type="submit" disabled={loading} className="btn-primary flex-1 disabled:opacity-50">
          {loading ? 'Saving...' : (initial?._id ? 'Update' : 'Save Note')}
        </button>
      </div>
    </form>
  );
};

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [saving, setSaving] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');

  const fetchNotes = useCallback(async () => {
    try {
      const params = typeFilter ? `?type=${typeFilter}` : '';
      const res = await api.get(`/notes${params}`);
      setNotes(res.data.data);
    } catch (err) {
      toast.error('Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const handleAdd = async (form) => {
    setSaving(true);
    try {
      await api.post('/notes', form);
      toast.success('Note saved! 📝');
      setShowModal(false);
      fetchNotes();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    setSaving(true);
    try {
      await api.put(`/notes/${editNote._id}`, form);
      toast.success('Note updated!');
      setEditNote(null);
      fetchNotes();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${id}`);
      toast.success('Note deleted');
      fetchNotes();
    } catch (err) { toast.error(err.message); }
  };

  const handlePin = async (note) => {
    try {
      await api.put(`/notes/${note._id}`, { isPinned: !note.isPinned });
      fetchNotes();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-white font-bold text-xl">Notes</h1>
          <p className="text-white/40 text-sm">{notes.length} notes saved</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1 glass rounded-xl p-1">
            {[{ v: '', l: 'All' }, { v: 'quick', l: '⚡ Quick' }, { v: 'journal', l: '📖 Journal' }].map(opt => (
              <button key={opt.v} onClick={() => setTypeFilter(opt.v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                  ${typeFilter === opt.v ? 'bg-violet-600 text-white' : 'text-white/50 hover:text-white'}`}>
                {opt.l}
              </button>
            ))}
          </div>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> New Note
          </motion.button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : (
        <AnimatePresence mode="popLayout">
          {notes.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="glass rounded-2xl p-16 text-center">
              <BookOpen className="w-10 h-10 text-white/15 mx-auto mb-3" />
              <p className="text-white/30 text-sm">No notes yet. Start writing!</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {notes.map(note => (
                <NoteCard key={note._id} note={note} onEdit={setEditNote} onDelete={handleDelete} onPin={handlePin} />
              ))}
            </div>
          )}
        </AnimatePresence>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Note">
        <NoteForm onSubmit={handleAdd} onCancel={() => setShowModal(false)} loading={saving} />
      </Modal>
      <Modal isOpen={!!editNote} onClose={() => setEditNote(null)} title="Edit Note">
        {editNote && <NoteForm initial={editNote} onSubmit={handleEdit} onCancel={() => setEditNote(null)} loading={saving} />}
      </Modal>
    </div>
  );
}
