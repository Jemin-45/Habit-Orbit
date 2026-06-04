import { Menu, Sun, Moon, Bell } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getGreeting } from '../../utils/helpers';
import { motion } from 'framer-motion';

export default function Header({ onMenuClick }) {
  const { toggleTheme, isDark } = useTheme();
  const { user } = useAuth();

  return (
    <header className="glass border-b border-white/8 px-5 py-3.5 flex items-center gap-4 sticky top-0 z-20">
      <button onClick={onMenuClick}
        className="lg:hidden text-white/60 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/5">
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex-1 min-w-0">
        <p className="text-white/50 text-xs">{getGreeting()},</p>
        <h2 className="text-white font-semibold text-sm truncate">{user?.name}</h2>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <motion.button whileTap={{ scale: 0.9 }} onClick={toggleTheme}
          className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white hover:border-violet-500/40 transition-all">
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </motion.button>

        {/* Notifications (decorative) */}
        <motion.button whileTap={{ scale: 0.9 }}
          className="w-9 h-9 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white hover:border-violet-500/40 transition-all relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-violet-500" />
        </motion.button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-glow cursor-pointer">
          {user?.name?.[0]?.toUpperCase()}
        </div>
      </div>
    </header>
  );
}
