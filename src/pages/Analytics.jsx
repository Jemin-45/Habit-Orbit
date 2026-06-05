import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Download, TrendingUp, BarChart2, Activity, Calendar } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/common/LoadingSpinner';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const COLORS = ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

const ChartCard = ({ title, subtitle, icon: Icon, children, id }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
    className="glass rounded-2xl p-5" id={id}>
    <div className="flex items-center gap-2 mb-5">
      <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
        <Icon className="w-4 h-4 text-violet-400" />
      </div>
      <div>
        <h3 className="text-white font-semibold text-sm">{title}</h3>
        {subtitle && <p className="text-white/40 text-xs">{subtitle}</p>}
      </div>
    </div>
    {children}
  </motion.div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl px-3 py-2 border border-white/10">
      <p className="text-white/60 text-xs mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-white text-sm font-medium" style={{ color: p.color }}>
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

const HeatmapCell = ({ count }) => {
  const intensity = count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : 3;
  const colors = ['rgba(255,255,255,0.05)', 'rgba(139,92,246,0.3)', 'rgba(139,92,246,0.6)', 'rgba(139,92,246,0.9)'];
  return <div className="w-3 h-3 rounded-sm transition-all" style={{ background: colors[intensity] }} title={`${count} tasks`} />;
};

export default function Analytics() {
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState([]);
  const [activityData, setActivityData] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef(null);

  const [error, setError] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, wk, mo, ac, hm] = await Promise.all([
        api.get('/analytics/overview'),
        api.get('/analytics/weekly'),
        api.get('/analytics/monthly'),
        api.get('/analytics/activities'),
        api.get('/analytics/heatmap'),
      ]);
      setOverview(ov.data.data);
      setWeekly(wk.data.data);
      setMonthly(mo.data.data);
      setActivityData(ac.data.data.map((a, i) => ({ ...a, value: a.totalDays, fill: COLORS[i % COLORS.length] })));
      setHeatmap(hm.data.data);
    } catch (err) {
      console.error('Analytics load error:', err);
      setError(err.message || 'Failed to load analytics');
      toast.error('Failed to load analytics — tap Retry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const exportPDF = async () => {
    setExporting(true);
    try {
      const el = reportRef.current;
      const canvas = await html2canvas(el, { backgroundColor: '#0d0d1a', scale: 1.5, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgRatio = canvas.height / canvas.width;
      const imgHeight = pageWidth * imgRatio;

      pdf.setFillColor(13, 13, 26);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');

      let yPos = 0;
      if (imgHeight > pageHeight) {
        let yOffset = 0;
        while (yOffset < canvas.height) {
          const sliceHeight = Math.min((pageHeight / pageWidth) * canvas.width, canvas.height - yOffset);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = canvas.width;
          sliceCanvas.height = sliceHeight;
          sliceCanvas.getContext('2d').drawImage(canvas, 0, -yOffset);
          const sliceData = sliceCanvas.toDataURL('image/png');
          if (yOffset > 0) pdf.addPage();
          pdf.addImage(sliceData, 'PNG', 0, 0, pageWidth, (sliceHeight / canvas.width) * pageWidth);
          yOffset += sliceHeight;
        }
      } else {
        pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, imgHeight);
      }

      pdf.save(`life-tracker-report-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF exported! 📄');
    } catch (err) {
      toast.error('Export failed: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>;

  if (error) return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="glass rounded-2xl p-8 text-center max-w-md">
        <div className="text-4xl mb-3">📊</div>
        <h3 className="text-white font-semibold text-lg mb-2">Analytics Unavailable</h3>
        <p className="text-white/50 text-sm mb-5">The server may be waking up. This usually takes a few seconds on free hosting.</p>
        <motion.button whileTap={{ scale: 0.95 }} onClick={fetchAll}
          className="btn-primary flex items-center gap-2 text-sm mx-auto">
          <Activity className="w-4 h-4" /> Retry
        </motion.button>
      </div>
    </div>
  );

  const heatmapRows = [];
  for (let i = 0; i < heatmap.length; i += 7) heatmapRows.push(heatmap.slice(i, i + 7));

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-white font-bold text-xl">Analytics</h1>
          <p className="text-white/40 text-sm">Your productivity insights</p>
        </div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={exportPDF} disabled={exporting}
          className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60">
          <Download className="w-4 h-4" />
          {exporting ? 'Exporting...' : 'Export PDF'}
        </motion.button>
      </div>

      <div ref={reportRef} className="space-y-5">
        {/* Overview stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Tasks', value: overview?.totalTasks ?? 0, color: 'text-violet-400' },
            { label: 'Completed', value: overview?.completedTasks ?? 0, color: 'text-emerald-400' },
            { label: 'Productivity', value: `${overview?.productivityScore ?? 0}%`, color: 'text-indigo-400' },
            { label: 'Best Streak', value: `${overview?.currentStreak ?? 0}🔥`, color: 'text-orange-400' },
          ].map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass rounded-xl p-4 text-center">
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-white/40 text-xs mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Weekly chart */}
        <ChartCard title="Weekly Productivity" subtitle="Tasks completed this week" icon={BarChart2} id="weekly-chart">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekly} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} width={25} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="completed" name="Completed" radius={[6, 6, 0, 0]}
                fill="url(#barGrad)" />
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* Monthly trend */}
          <ChartCard title="Monthly Trend" subtitle="Last 4 weeks overview" icon={TrendingUp}>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="week" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} axisLine={false} tickLine={false} width={25} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="completed" name="Completed" stroke="#8b5cf6" strokeWidth={2} fill="url(#compGrad)" />
                <Area type="monotone" dataKey="total" name="Total" stroke="#6366f150" strokeWidth={1.5} fill="transparent" strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Activity breakdown */}
          <ChartCard title="Activity Breakdown" subtitle="Total days per activity" icon={Activity}>
            {activityData.length === 0 ? (
              <div className="flex items-center justify-center h-48 text-white/30 text-sm">
                No activity data yet
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart>
                    <Pie data={activityData} cx="50%" cy="50%" innerRadius={45} outerRadius={75}
                      dataKey="value" paddingAngle={3} strokeWidth={0}>
                      {activityData.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {activityData.slice(0, 5).map((a, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-sm">{a.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between">
                          <span className="text-white/70 text-xs truncate">{a.name}</span>
                          <span className="text-white/50 text-xs">{a.totalDays}d</span>
                        </div>
                        <div className="h-1 bg-white/8 rounded-full mt-1">
                          <div className="h-full rounded-full transition-all" style={{
                            width: `${activityData[0]?.totalDays ? (a.totalDays / activityData[0].totalDays) * 100 : 0}%`,
                            background: COLORS[i % COLORS.length]
                          }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ChartCard>
        </div>

        {/* Heatmap */}
        <ChartCard title="Productivity Heatmap" subtitle="Task completions over the last 90 days" icon={Calendar}>
          <div className="overflow-x-auto">
            <div className="flex gap-1 min-w-max">
              {heatmapRows.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-1">
                  {week.map((day, di) => <HeatmapCell key={di} count={day.count} />)}
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4 justify-end">
            <span className="text-white/30 text-xs">Less</span>
            {[0, 1, 2, 3].map(i => <HeatmapCell key={i} count={i} />)}
            <span className="text-white/30 text-xs">More</span>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
