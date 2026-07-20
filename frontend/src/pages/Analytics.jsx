<<<<<<< HEAD
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { useApp } from '../context/AppContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { BarChart3 } from 'lucide-react';
import api from '../api/axios';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#f97316', '#ec4899'];

export default function Analytics() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/reports/dashboard');
        // ✅ unwrap consistently, same as AppContext's fetchDashboard
        const data = res.data?.data || res.data || null;
        setDashboardData(data);

        // मासिक डेटा (शेवटचे 6 महिने)
        const monthly = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date();
          d.setMonth(d.getMonth() - i);
          const mRes = await api.get('/reports/monthly', {
            params: { month: d.getMonth() + 1, year: d.getFullYear() }
          });
          const mData = mRes.data?.data || mRes.data || {};
          monthly.push({
            month: d.toLocaleString('default', { month: 'short' }),
            updates: mData?.totalUpdates || 0,
            hours: mData?.totalHours || 0,
            completed: mData?.totalCompleted || 0,
            pending: mData?.totalPending || 0
          });
        }
        setMonthlyData(monthly);
      } catch (err) { /* टोस्ट */ }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading || !dashboardData) return <LoadingSpinner size="lg" text="Analytics लोड होत आहे..." />;

  // ✅ safe defaults so a missing/partial dashboard payload can't crash the page
  const {
    kpis = {},
    weeklyData: weekData = [],
    teamStats = [],
    taskStatus = {},
    internDistribution = [],
    hours
  } = dashboardData || {};

  // प्रोडक्टिव्हिटी डेटा (टीमनुसार)
  const productivityData = teamStats.map(t => ({
    name: t.name,
    productivity: t.totalTasks > 0 ? Math.round((t.completedTasks / t.totalTasks) * 100) : 0,
    tasks: t.totalTasks,
    color: t.color
  }));

  // वर्किंग अवर्स डेटा
  const hoursData = weekData.map(d => ({
    day: d.day,
    hours: d.hours,
    tasks: d.tasks
  }));

  // रेडार डेटा
  const radarData = teamStats.map(t => ({
    subject: t.name,
    tasks: t.totalTasks,
    completed: t.completedTasks,
    interns: t.internCount * 10
  }));

  const tooltipStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0', fontSize: '13px' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-dark-400 mt-1">Interactive performance charts & insights</p>
      </div>

      {/* वीकली टास्क्स + अवर्स */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Weekly Tasks Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weekData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              <Line type="monotone" dataKey="tasks" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} name="Total" />
              <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Completed" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Working Hours (Weekly)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hoursData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]} fill="#06b6d4" name="Hours" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* मासिक ट्रेंड्स */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Monthly Trends (Last 6 Months)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="mUpdates" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="mHours" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
            <Area type="monotone" dataKey="updates" stroke="#6366f1" fill="url(#mUpdates)" strokeWidth={2} name="Updates" />
            <Area type="monotone" dataKey="hours" stroke="#10b981" fill="url(#mHours)" strokeWidth={2} name="Hours" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* प्रोडक्टिव्हिटी + रेडार */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Team Productivity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={productivityData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#334155' }} width={100} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Productivity']} />
              <Bar dataKey="productivity" radius={[0, 6, 6, 0]} name="Productivity %">
                {productivityData.map((entry, i) => (
                  <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Team Comparison (Radar)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData.length > 0 ? radarData : [{ subject: 'No Data', tasks: 0, completed: 0, interns: 0 }]}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
              <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar name="Tasks" dataKey="tasks" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Completed" dataKey="completed" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* कम्प्लीटेड vs पेंडिंग + अटेंडन्स */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Completed vs Pending</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Completed', value: taskStatus.completed || 0 },
                  { name: 'In Progress', value: taskStatus.inProgress || 0 },
                  { name: 'Pending', value: taskStatus.pending || 0 },
                  { name: 'Blocked', value: taskStatus.blocked || 0 }
                ].filter(d => d.value > 0)}
                cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" stroke="none"
              >
                {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Intern Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={internDistribution.filter(d => d.value > 0)}
                cx="50%" cy="50%" outerRadius={100} innerRadius={40} paddingAngle={3}
                dataKey="value" stroke="none"
                label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
              >
                {internDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* मासिक कम्प्लीशन रेट */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Monthly Completion Rate</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData.map(m => ({
            ...m,
            rate: m.updates > 0 ? Math.round((m.completed / m.updates) * 100) : 0
          }))} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Completion Rate']} />
            <Bar dataKey="rate" radius={[6, 6, 0, 0]} name="Completion %">
              {monthlyData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
=======
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { useApp } from '../context/AppContext';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { BarChart3 } from 'lucide-react';
import api from '../api/axios';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#f97316', '#ec4899'];

export default function Analytics() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [weeklyData, setWeeklyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/reports/dashboard');
        // ✅ unwrap consistently, same as AppContext's fetchDashboard
        const data = res.data?.data || res.data || null;
        setDashboardData(data);

        // मासिक डेटा (शेवटचे 6 महिने)
        const monthly = [];
        for (let i = 5; i >= 0; i--) {
          const d = new Date();
          d.setMonth(d.getMonth() - i);
          const mRes = await api.get('/reports/monthly', {
            params: { month: d.getMonth() + 1, year: d.getFullYear() }
          });
          const mData = mRes.data?.data || mRes.data || {};
          monthly.push({
            month: d.toLocaleString('default', { month: 'short' }),
            updates: mData?.totalUpdates || 0,
            hours: mData?.totalHours || 0,
            completed: mData?.totalCompleted || 0,
            pending: mData?.totalPending || 0
          });
        }
        setMonthlyData(monthly);
      } catch (err) { /* टोस्ट */ }
      finally { setLoading(false); }
    }
    load();
  }, []);

  if (loading || !dashboardData) return <LoadingSpinner size="lg" text="Analytics लोड होत आहे..." />;

  // ✅ safe defaults so a missing/partial dashboard payload can't crash the page
  const {
    kpis = {},
    weeklyData: weekData = [],
    teamStats = [],
    taskStatus = {},
    internDistribution = [],
    hours
  } = dashboardData || {};

  // प्रोडक्टिव्हिटी डेटा (टीमनुसार)
  const productivityData = teamStats.map(t => ({
    name: t.name,
    productivity: t.totalTasks > 0 ? Math.round((t.completedTasks / t.totalTasks) * 100) : 0,
    tasks: t.totalTasks,
    color: t.color
  }));

  // वर्किंग अवर्स डेटा
  const hoursData = weekData.map(d => ({
    day: d.day,
    hours: d.hours,
    tasks: d.tasks
  }));

  // रेडार डेटा
  const radarData = teamStats.map(t => ({
    subject: t.name,
    tasks: t.totalTasks,
    completed: t.completedTasks,
    interns: t.internCount * 10
  }));

  const tooltipStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0', fontSize: '13px' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-sm text-dark-400 mt-1">Interactive performance charts & insights</p>
      </div>

      {/* वीकली टास्क्स + अवर्स */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Weekly Tasks Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weekData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              <Line type="monotone" dataKey="tasks" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} name="Total" />
              <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Completed" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Working Hours (Weekly)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hoursData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="hours" radius={[6, 6, 0, 0]} fill="#06b6d4" name="Hours" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* मासिक ट्रेंड्स */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Monthly Trends (Last 6 Months)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="mUpdates" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="mHours" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
            <Area type="monotone" dataKey="updates" stroke="#6366f1" fill="url(#mUpdates)" strokeWidth={2} name="Updates" />
            <Area type="monotone" dataKey="hours" stroke="#10b981" fill="url(#mHours)" strokeWidth={2} name="Hours" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* प्रोडक्टिव्हिटी + रेडार */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Team Productivity</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={productivityData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#334155' }} width={100} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Productivity']} />
              <Bar dataKey="productivity" radius={[0, 6, 6, 0]} name="Productivity %">
                {productivityData.map((entry, i) => (
                  <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Team Comparison (Radar)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData.length > 0 ? radarData : [{ subject: 'No Data', tasks: 0, completed: 0, interns: 0 }]}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
              <PolarRadiusAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar name="Tasks" dataKey="tasks" stroke="#6366f1" fill="#6366f1" fillOpacity={0.15} strokeWidth={2} />
              <Radar name="Completed" dataKey="completed" stroke="#10b981" fill="#10b981" fillOpacity={0.15} strokeWidth={2} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
              <Tooltip contentStyle={tooltipStyle} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* कम्प्लीटेड vs पेंडिंग + अटेंडन्स */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Completed vs Pending</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { name: 'Completed', value: taskStatus.completed || 0 },
                  { name: 'In Progress', value: taskStatus.inProgress || 0 },
                  { name: 'Pending', value: taskStatus.pending || 0 },
                  { name: 'Blocked', value: taskStatus.blocked || 0 }
                ].filter(d => d.value > 0)}
                cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={4} dataKey="value" stroke="none"
              >
                {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Intern Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={internDistribution.filter(d => d.value > 0)}
                cx="50%" cy="50%" outerRadius={100} innerRadius={40} paddingAngle={3}
                dataKey="value" stroke="none"
                label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
              >
                {internDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* मासिक कम्प्लीशन रेट */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Monthly Completion Rate</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={monthlyData.map(m => ({
            ...m,
            rate: m.updates > 0 ? Math.round((m.completed / m.updates) * 100) : 0
          }))} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Completion Rate']} />
            <Bar dataKey="rate" radius={[6, 6, 0, 0]} name="Completion %">
              {monthlyData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}