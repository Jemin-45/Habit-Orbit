import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Save, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [tab, setTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', bio: user?.bio || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/profile', profileForm);
      updateUser(res.data.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) return toast.error('Passwords do not match');
    if (pwForm.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    setSavingPw(true);
    try {
      await api.put('/profile/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const TABS = [{ id: 'profile', label: 'Profile' }, { id: 'security', label: 'Security' }, { id: 'preferences', label: 'Preferences' }];

  return (
    <div className="space-y-5 max-w-xl">
      <div>
        <h1 className="text-white font-bold text-xl">Settings</h1>
        <p className="text-white/40 text-sm">Manage your account preferences</p>
      </div>

      {/* Avatar */}
      <div className="glass rounded-2xl p-6 flex items-center gap-5">
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-glow">
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </div>
        <div>
          <h2 className="text-white font-semibold">{user?.name}</h2>
          <p className="text-white/40 text-sm">{user?.email}</p>
          <p className="text-white/30 text-xs mt-1">Member since {new Date(user?.createdAt).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 glass rounded-xl p-1">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all
              ${tab === t.id ? 'bg-violet-600 text-white shadow-lg' : 'text-white/50 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5">
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="text-white/70 text-xs font-medium mb-1.5 block">Display Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))}
                  className="input-field pl-10" placeholder="Your name" required />
              </div>
            </div>
            <div>
              <label className="text-white/70 text-xs font-medium mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input value={user?.email} disabled className="input-field pl-10 opacity-40 cursor-not-allowed" />
              </div>
            </div>
            <div>
              <label className="text-white/70 text-xs font-medium mb-1.5 block">Bio</label>
              <textarea value={profileForm.bio}
                onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))}
                className="input-field resize-none h-20" placeholder="Tell us about yourself..." maxLength={200} />
            </div>
            <motion.button type="submit" whileTap={{ scale: 0.97 }} disabled={saving}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </motion.button>
          </form>
        </motion.div>
      )}

      {/* Security tab */}
      {tab === 'security' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5">
          <h3 className="text-white font-semibold text-sm mb-4">Change Password</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            {[
              { label: 'Current Password', key: 'currentPassword', placeholder: '••••••••' },
              { label: 'New Password', key: 'newPassword', placeholder: 'Min. 6 characters' },
              { label: 'Confirm New Password', key: 'confirm', placeholder: 'Re-enter new password' },
            ].map(field => (
              <div key={field.key}>
                <label className="text-white/70 text-xs font-medium mb-1.5 block">{field.label}</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input type="password" value={pwForm[field.key]}
                    onChange={e => setPwForm(f => ({ ...f, [field.key]: e.target.value }))}
                    className="input-field pl-10" placeholder={field.placeholder} required />
                </div>
              </div>
            ))}
            <motion.button type="submit" whileTap={{ scale: 0.97 }} disabled={savingPw}
              className="btn-primary w-full disabled:opacity-50">
              {savingPw ? 'Updating...' : 'Update Password'}
            </motion.button>
          </form>
        </motion.div>
      )}

      {/* Preferences tab */}
      {tab === 'preferences' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5 space-y-4">
          <h3 className="text-white font-semibold text-sm">App Preferences</h3>
          <div className="flex items-center justify-between p-4 glass rounded-xl">
            <div>
              <p className="text-white text-sm font-medium">Theme</p>
              <p className="text-white/40 text-xs">Choose dark or light mode</p>
            </div>
            <button onClick={toggleTheme}
              className={`relative w-12 h-6 rounded-full transition-colors ${theme === 'dark' ? 'bg-violet-600' : 'bg-white/20'}`}>
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform
                ${theme === 'dark' ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
          </div>
          <div className="flex items-center justify-between p-4 glass rounded-xl opacity-50">
            <div>
              <p className="text-white text-sm font-medium">Notifications</p>
              <p className="text-white/40 text-xs">Coming soon</p>
            </div>
            <div className="relative w-12 h-6 rounded-full bg-white/10">
              <span className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white/30 shadow" />
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
