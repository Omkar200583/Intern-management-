import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import KPICard from '../components/common/KPICard';
import ProgressBar from '../components/common/ProgressBar';
import WeeklyProgressChart from '../components/charts/WeeklyProgressChart';
import TeamPerformanceChart from '../components/charts/TeamPerformanceChart';
import TaskStatusChart from '../components/charts/TaskStatusChart';
import ProjectProgressChart from '../components/charts/ProjectProgressChart';
import InternDistributionChart from '../components/charts/InternDistributionChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getInitials, getRelativeTime, truncateText } from '../utils/helpers';
import { getStatusBadge } from '../utils/helpers';
import api from '../api/axios';
import {
  Users, GraduationCap, FolderKanban, CheckCircle2, Clock,
  TrendingUp, Calendar, BarChart3, ArrowUpRight, CalendarCheck,
  UserCheck, UserX
} from 'lucide-react';

export default function Dashboard() {
  const { dashboardData, dashboardLoading, fetchDashboard } = useApp();
  const navigate = useNavigate();

  // ✅ Today's attendance — pulled separately via the existing
  // GET /attendance/roster?date=... endpoint (same one Attendance.jsx uses),
  // since the dashboard aggregate endpoint doesn't include attendance.
  const today = new Date().toISOString().split('T')[0];
  const [attendanceRoster, setAttendanceRoster] = useState([]); // active interns
  const [attendanceRecords, setAttendanceRecords] = useState([]); // today's marked records
  const [attendanceLoading, setAttendanceLoading] = useState(true);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  useEffect(() => {
    const loadTodayAttendance = async () => {
      try {
        setAttendanceLoading(true);
        const { data } = await api.get('/attendance/roster', { params: { date: today } });
        setAttendanceRoster(data?.data?.interns || []);
        setAttendanceRecords(data?.data?.attendance?.records || []);
      } catch (err) {
        setAttendanceRoster([]);
        setAttendanceRecords([]);
      } finally {
        setAttendanceLoading(false);
      }
    };
    loadTodayAttendance();
  }, [today]);

  if (dashboardLoading || !dashboardData) return <LoadingSpinner size="lg" text="डॅशबोर्ड लोड होत आहे..." />;

  const { kpis, weeklyData, teamStats, projects, taskStatus, internDistribution, recentActivities, hours } = dashboardData;

  // Build a quick lookup of today's marked attendance per intern
  const recordMap = {};
  attendanceRecords.forEach(rec => {
    const internId = rec.intern?._id || rec.intern;
    if (internId) recordMap[internId] = rec;
  });

  const totalActiveInterns = attendanceRoster.length;
  const presentCount = attendanceRoster.filter(i => recordMap[i._id]?.isPresent).length;
  const absentCount = attendanceRoster.filter(i => recordMap[i._id] && !recordMap[i._id].isPresent).length;
  const notMarkedCount = totalActiveInterns - presentCount - absentCount;
  const attendancePct = totalActiveInterns > 0 ? Math.round((presentCount / totalActiveInterns) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* हेडिंग */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-dark-400 mt-1">Engineering team overview & performance metrics</p>
      </div>

      {/* KPI कार्ड्स */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <KPICard icon={Users} label="Total Teams" value={kpis.totalTeams} color="accent" delay={0} />
        <KPICard icon={GraduationCap} label="Total Interns" value={kpis.totalInterns} color="green" delay={0.05} />
        <KPICard icon={GraduationCap} label="Active Interns" value={kpis.activeInterns} color="cyan" delay={0.1} />
        <KPICard icon={FolderKanban} label="Projects" value={kpis.totalProjects} color="amber" delay={0.15} />
        <KPICard icon={CheckCircle2} label="Completed Tasks" value={kpis.completedTasks} color="green" delay={0.2} />
        <KPICard icon={Clock} label="Pending Tasks" value={kpis.pendingTasks} color="red" delay={0.25} />
        <KPICard icon={TrendingUp} label="Weekly Progress" value={kpis.weeklyProgress} color="blue" delay={0.3} />
        <KPICard icon={Calendar} label="Monthly Progress" value={kpis.monthlyProgress} color="purple" delay={0.35} />
        <KPICard icon={BarChart3} label="Avg Performance" value={`${kpis.avgPerformance}%`} color="amber" delay={0.4} />
        <KPICard icon={Clock} label="Total Hours" value={hours.total} color="cyan" delay={0.45} />
        <KPICard icon={CalendarCheck} label="Today's Attendance" value={`${attendancePct}%`} color="green" delay={0.5} />
      </div>

      {/* आजची Attendance */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-accent" /> Today's Attendance
          </h3>
          <button
            onClick={() => navigate('/attendance')}
            className="text-xs text-accent hover:text-accent/80 flex items-center gap-1"
          >
            Mark / View Attendance <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {attendanceLoading ? (
          <div className="text-center py-8 text-sm text-dark-400">Loading attendance...</div>
        ) : totalActiveInterns === 0 ? (
          <div className="text-center py-8 text-sm text-dark-400">No active interns found.</div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
              <div className="glass-card p-3">
                <Users className="w-4 h-4 text-accent mb-1" />
                <p className="text-lg font-bold text-white">{totalActiveInterns}</p>
                <p className="text-[10px] text-dark-500">Active Interns</p>
              </div>
              <div className="glass-card p-3">
                <UserCheck className="w-4 h-4 text-emerald-400 mb-1" />
                <p className="text-lg font-bold text-white">{presentCount}</p>
                <p className="text-[10px] text-dark-500">Present</p>
              </div>
              <div className="glass-card p-3">
                <UserX className="w-4 h-4 text-red-400 mb-1" />
                <p className="text-lg font-bold text-white">{absentCount}</p>
                <p className="text-[10px] text-dark-500">Absent</p>
              </div>
              <div className="glass-card p-3">
                <Clock className="w-4 h-4 text-amber-400 mb-1" />
                <p className="text-lg font-bold text-white">{notMarkedCount}</p>
                <p className="text-[10px] text-dark-500">Not Marked</p>
              </div>
            </div>

            <ProgressBar value={attendancePct} color={attendancePct >= 75 ? 'green' : attendancePct >= 40 ? 'amber' : 'red'} />

            {/* क्विक इंटर्न-वाईज स्टेटस */}
            <div className="mt-4 flex flex-wrap gap-2">
              {attendanceRoster.map(intern => {
                const rec = recordMap[intern._id];
                const status = !rec ? 'not-marked' : rec.isPresent ? 'present' : 'absent';
                const badgeClass =
                  status === 'present' ? 'bg-emerald-500/10 text-emerald-400' :
                  status === 'absent' ? 'bg-red-500/10 text-red-400' :
                  'bg-dark-700/50 text-dark-400';
                return (
                  <span
                    key={intern._id}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 cursor-pointer hover:opacity-80 ${badgeClass}`}
                    title={status === 'not-marked' ? 'Not marked yet' : status === 'present' ? 'Present' : 'Absent'}
                    onClick={() => navigate(`/interns/${intern._id}`)}
                  >
                    {intern.fullName}
                  </span>
                );
              })}
            </div>
          </>
        )}
      </motion.div>

      {/* चार्ट्स - पहिली रांग */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Weekly Progress</h3>
          <WeeklyProgressChart data={weeklyData} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Team Performance</h3>
          <TeamPerformanceChart data={teamStats} />
        </motion.div>
      </div>

      {/* चार्ट्स - दुसरी रांग */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Task Status</h3>
          <TaskStatusChart data={taskStatus} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Project Progress</h3>
          <ProjectProgressChart data={projects} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Intern Distribution</h3>
          <InternDistributionChart data={internDistribution} />
        </motion.div>
      </div>

      {/* प्रोजेक्ट प्रगती बार्स */}
      {projects.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }} className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Project Progress Overview</h3>
          <div className="space-y-4">
            {projects.slice(0, 6).map(p => (
              <div key={p._id}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-dark-200">{p.name}</span>
                  <span className={`text-xs ${getStatusBadge(p.status)}`}>{p.status}</span>
                </div>
                <ProgressBar value={p.progress} color={p.progress >= 75 ? 'green' : p.progress >= 40 ? 'amber' : 'red'} />
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* अलीकडील क्रिया */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-5">
        <h3 className="text-sm font-semibold text-white mb-4">Recent Activities</h3>
        <div className="space-y-3">
          {recentActivities.map((activity, i) => (
            <div key={activity._id || i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-dark-800/40 transition-colors cursor-pointer"
              onClick={() => navigate(`/interns/${activity.intern?._id}`)}>
              <div className="w-9 h-9 rounded-full bg-dark-800 flex items-center justify-center flex-shrink-0 text-xs font-bold text-accent">
                {activity.intern?.photo
                  ? <img src={activity.intern.photo} alt="" className="w-9 h-9 rounded-full object-cover" />
                  : getInitials(activity.intern?.fullName)
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-dark-200">
                  <span className="text-white font-medium">{activity.intern?.fullName}</span>
                  {' - '}{truncateText(activity.task || activity.description, 60)}
                </p>
                <p className="text-xs text-dark-500">
                  {activity.team?.name} · {getRelativeTime(activity.createdAt)}
                </p>
              </div>
              <span className={`text-xs flex-shrink-0 ${getStatusBadge(activity.status)}`}>{activity.status}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );

}