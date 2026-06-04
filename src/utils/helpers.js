import { format, isToday, isTomorrow, isPast, parseISO } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '';
  const d = typeof date === 'string' ? parseISO(date) : date;
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return format(d, 'MMM d, yyyy');
};

export const formatShortDate = (date) => {
  if (!date) return '';
  return format(typeof date === 'string' ? parseISO(date) : date, 'MMM d');
};

export const isOverdue = (dueDate) => {
  if (!dueDate) return false;
  const d = typeof dueDate === 'string' ? parseISO(dueDate) : dueDate;
  return isPast(d) && !isToday(d);
};

export const getPriorityConfig = (priority) => {
  const configs = {
    high: { label: 'High', class: 'badge-high', color: '#ef4444', dot: 'bg-red-400' },
    medium: { label: 'Medium', class: 'badge-medium', color: '#f59e0b', dot: 'bg-amber-400' },
    low: { label: 'Low', class: 'badge-low', color: '#10b981', dot: 'bg-emerald-400' },
  };
  return configs[priority] || configs.medium;
};

export const getProductivityLevel = (score) => {
  if (score >= 80) return { label: 'Excellent', color: '#10b981' };
  if (score >= 60) return { label: 'Good', color: '#8b5cf6' };
  if (score >= 40) return { label: 'Average', color: '#f59e0b' };
  return { label: 'Low', color: '#ef4444' };
};

export const getTodayString = () => new Date().toISOString().split('T')[0];

export const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export const truncate = (str, len = 60) => str?.length > len ? str.slice(0, len) + '…' : str;
