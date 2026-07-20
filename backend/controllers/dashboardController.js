<<<<<<< HEAD
import Team from "../models/Team.js";
import Intern from "../models/Intern.js";
import Update from "../models/Update.js";
import Project from "../models/Project.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * DAY_MS);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY_MS);

    const [
      totalTeams,
      totalInterns,
      activeInterns,
      totalProjects,
      allUpdates,
      teams,
      interns,
      projects,
    ] = await Promise.all([
      Team.countDocuments(),
      Intern.countDocuments(),
      Intern.countDocuments({ status: "active" }),
      Project.countDocuments(),
      Update.find().populate("intern", "fullName photo").populate("team", "name").populate("project", "name"),
      Team.find(),
      Intern.find(),
      Project.find().populate("team", "name color"),    ]);

    // ---------- KPIs ----------
    const completedTasks = allUpdates.filter((u) => u.status === "completed").length;
    const pendingTasks = allUpdates.filter((u) => u.status !== "completed").length;

    const weekUpdates = allUpdates.filter((u) => new Date(u.date) >= sevenDaysAgo);
    const monthUpdates = allUpdates.filter((u) => new Date(u.date) >= thirtyDaysAgo);

    const weeklyProgress = weekUpdates.length > 0
      ? Math.round((weekUpdates.filter((u) => u.status === "completed").length / weekUpdates.length) * 100)
      : 0;

    const monthlyProgress = monthUpdates.length > 0
      ? Math.round((monthUpdates.filter((u) => u.status === "completed").length / monthUpdates.length) * 100)
      : 0;

    const avgPerformance = interns.length > 0
      ? Math.round(interns.reduce((sum, i) => sum + (i.performanceScore || 0), 0) / interns.length)
      : 0;

    const totalHours = allUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    const kpis = {
      totalTeams,
      totalInterns,
      activeInterns,
      totalProjects,
      completedTasks,
      pendingTasks,
      weeklyProgress,
      monthlyProgress,
      avgPerformance,
    };

    // ---------- weeklyData: last 7 days, updates per day ----------
    // ASSUMPTION: WeeklyProgressChart expects an array of
    // { day: 'Mon', date: '2026-07-08', completed, pending, hours }
    // Adjust keys here if your chart component expects different prop names.
    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(now.getTime() - i * DAY_MS);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart.getTime() + DAY_MS);

      const dayUpdates = allUpdates.filter((u) => {
        const d = new Date(u.date);
        return d >= dayStart && d < dayEnd;
      });

      weeklyData.push({
        day: dayStart.toLocaleDateString("en-US", { weekday: "short" }),
        date: dayStart.toISOString().split("T")[0],
        completed: dayUpdates.filter((u) => u.status === "completed").length,
        pending: dayUpdates.filter((u) => u.status !== "completed").length,
        hours: dayUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0),
      });
    }

    // ---------- teamStats: per-team completion + hours ----------
    // ASSUMPTION: TeamPerformanceChart expects { name, completed, pending, hours, performance }
    const teamStats = teams.map((team) => {
      const teamUpdates = allUpdates.filter(
        (u) => u.team && u.team._id.toString() === team._id.toString()
      );
      const completed = teamUpdates.filter((u) => u.status === "completed").length;
      const total = teamUpdates.length;
      return {
        name: team.name,
        completed,
        pending: total - completed,
        hours: teamUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0),
        performance: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });

    // ---------- taskStatus: counts by status ----------
    // ASSUMPTION: TaskStatusChart expects [{ name: 'Completed', value: 12 }, ...]
    // (this is the standard recharts Pie/Donut input shape)
    const statusCounts = allUpdates.reduce((acc, u) => {
      acc[u.status] = (acc[u.status] || 0) + 1;
      return acc;
    }, {});
    const taskStatus = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // ---------- projects: for ProjectProgressChart + progress bars list ----------
    // Dashboard.jsx reads p._id, p.name, p.status, p.progress directly — matches Project model.
    const projectsForDashboard = projects
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 10)
      .map((p) => ({
        _id: p._id,
        name: p.name,
        status: p.status,
        progress: p.progress || 0,
        team: p.team,
      }));

    // ---------- internDistribution: interns per team ----------
    // ASSUMPTION: InternDistributionChart expects [{ name: 'Backend Team', value: 5 }, ...]
    const distributionMap = {};
    interns.forEach((i) => {
      const teamId = i.team ? i.team.toString() : "unassigned";
      distributionMap[teamId] = (distributionMap[teamId] || 0) + 1;
    });
    const internDistribution = Object.entries(distributionMap).map(([teamId, value]) => {
      const team = teams.find((t) => t._id.toString() === teamId);
      return { name: team ? team.name : "Unassigned", value };
    });

    // ---------- recentActivities: last 10 updates ----------
    const recentActivities = allUpdates
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    res.json({
      success: true,
      data: {
        kpis,
        weeklyData,
        teamStats,
        projects: projectsForDashboard,
        taskStatus,
        internDistribution,
        recentActivities,
        hours: { total: totalHours },
      },
    });
  } catch (err) {
    next(err);
  }
=======
import Team from "../models/Team.js";
import Intern from "../models/Intern.js";
import Update from "../models/Update.js";
import Project from "../models/Project.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * DAY_MS);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY_MS);

    const [
      totalTeams,
      totalInterns,
      activeInterns,
      totalProjects,
      allUpdates,
      teams,
      interns,
      projects,
    ] = await Promise.all([
      Team.countDocuments(),
      Intern.countDocuments(),
      Intern.countDocuments({ status: "active" }),
      Project.countDocuments(),
      Update.find().populate("intern", "fullName photo").populate("team", "name").populate("project", "name"),
      Team.find(),
      Intern.find(),
      Project.find().populate("team", "name color"),    ]);

    // ---------- KPIs ----------
    const completedTasks = allUpdates.filter((u) => u.status === "completed").length;
    const pendingTasks = allUpdates.filter((u) => u.status !== "completed").length;

    const weekUpdates = allUpdates.filter((u) => new Date(u.date) >= sevenDaysAgo);
    const monthUpdates = allUpdates.filter((u) => new Date(u.date) >= thirtyDaysAgo);

    const weeklyProgress = weekUpdates.length > 0
      ? Math.round((weekUpdates.filter((u) => u.status === "completed").length / weekUpdates.length) * 100)
      : 0;

    const monthlyProgress = monthUpdates.length > 0
      ? Math.round((monthUpdates.filter((u) => u.status === "completed").length / monthUpdates.length) * 100)
      : 0;

    const avgPerformance = interns.length > 0
      ? Math.round(interns.reduce((sum, i) => sum + (i.performanceScore || 0), 0) / interns.length)
      : 0;

    const totalHours = allUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    const kpis = {
      totalTeams,
      totalInterns,
      activeInterns,
      totalProjects,
      completedTasks,
      pendingTasks,
      weeklyProgress,
      monthlyProgress,
      avgPerformance,
    };

    // ---------- weeklyData: last 7 days, updates per day ----------
    // ASSUMPTION: WeeklyProgressChart expects an array of
    // { day: 'Mon', date: '2026-07-08', completed, pending, hours }
    // Adjust keys here if your chart component expects different prop names.
    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(now.getTime() - i * DAY_MS);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart.getTime() + DAY_MS);

      const dayUpdates = allUpdates.filter((u) => {
        const d = new Date(u.date);
        return d >= dayStart && d < dayEnd;
      });

      weeklyData.push({
        day: dayStart.toLocaleDateString("en-US", { weekday: "short" }),
        date: dayStart.toISOString().split("T")[0],
        completed: dayUpdates.filter((u) => u.status === "completed").length,
        pending: dayUpdates.filter((u) => u.status !== "completed").length,
        hours: dayUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0),
      });
    }

    // ---------- teamStats: per-team completion + hours ----------
    // ASSUMPTION: TeamPerformanceChart expects { name, completed, pending, hours, performance }
    const teamStats = teams.map((team) => {
      const teamUpdates = allUpdates.filter(
        (u) => u.team && u.team._id.toString() === team._id.toString()
      );
      const completed = teamUpdates.filter((u) => u.status === "completed").length;
      const total = teamUpdates.length;
      return {
        name: team.name,
        completed,
        pending: total - completed,
        hours: teamUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0),
        performance: total > 0 ? Math.round((completed / total) * 100) : 0,
      };
    });

    // ---------- taskStatus: counts by status ----------
    // ASSUMPTION: TaskStatusChart expects [{ name: 'Completed', value: 12 }, ...]
    // (this is the standard recharts Pie/Donut input shape)
    const statusCounts = allUpdates.reduce((acc, u) => {
      acc[u.status] = (acc[u.status] || 0) + 1;
      return acc;
    }, {});
    const taskStatus = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    // ---------- projects: for ProjectProgressChart + progress bars list ----------
    // Dashboard.jsx reads p._id, p.name, p.status, p.progress directly — matches Project model.
    const projectsForDashboard = projects
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .slice(0, 10)
      .map((p) => ({
        _id: p._id,
        name: p.name,
        status: p.status,
        progress: p.progress || 0,
        team: p.team,
      }));

    // ---------- internDistribution: interns per team ----------
    // ASSUMPTION: InternDistributionChart expects [{ name: 'Backend Team', value: 5 }, ...]
    const distributionMap = {};
    interns.forEach((i) => {
      const teamId = i.team ? i.team.toString() : "unassigned";
      distributionMap[teamId] = (distributionMap[teamId] || 0) + 1;
    });
    const internDistribution = Object.entries(distributionMap).map(([teamId, value]) => {
      const team = teams.find((t) => t._id.toString() === teamId);
      return { name: team ? team.name : "Unassigned", value };
    });

    // ---------- recentActivities: last 10 updates ----------
    const recentActivities = allUpdates
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    res.json({
      success: true,
      data: {
        kpis,
        weeklyData,
        teamStats,
        projects: projectsForDashboard,
        taskStatus,
        internDistribution,
        recentActivities,
        hours: { total: totalHours },
      },
    });
  } catch (err) {
    next(err);
  }
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
};