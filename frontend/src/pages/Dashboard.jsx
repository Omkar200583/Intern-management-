<<<<<<< HEAD
import { useEffect } from 'react';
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
import {
  Users, GraduationCap, FolderKanban, CheckCircle2, Clock,
  TrendingUp, Calendar, BarChart3, ArrowUpRight
} from 'lucide-react';

export default function Dashboard() {
  const { dashboardData, dashboardLoading, fetchDashboard } = useApp();
  const navigate = useNavigate();

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  if (dashboardLoading || !dashboardData) return <LoadingSpinner size="lg" text="डॅशबोर्ड लोड होत आहे..." />;

  const { kpis, weeklyData, teamStats, projects, taskStatus, internDistribution, recentActivities, hours } = dashboardData;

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
      </div>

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
=======
import { useEffect } from 'react';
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
import {
  Users, GraduationCap, FolderKanban, CheckCircle2, Clock,
  TrendingUp, Calendar, BarChart3, ArrowUpRight
} from 'lucide-react';

export default function Dashboard() {
  const { dashboardData, dashboardLoading, fetchDashboard } = useApp();
  const navigate = useNavigate();

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  if (dashboardLoading || !dashboardData) return <LoadingSpinner size="lg" text="डॅशबोर्ड लोड होत आहे..." />;

  const { kpis, weeklyData, teamStats, projects, taskStatus, internDistribution, recentActivities, hours } = dashboardData;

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
      </div>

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
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}