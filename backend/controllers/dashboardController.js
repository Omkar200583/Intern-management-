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

      Intern.countDocuments({
        status: "active",
      }),

      Project.countDocuments(),

      Update.find()
        .populate("intern", "fullName photo")
        .populate("team", "name")
        .populate("project", "name"),

      Team.find(),

      Intern.find(),

      Project.find().populate("team", "name color"),
    ]);

    // ---------- KPIs ----------

    const completedTasks = allUpdates.filter(
      (u) => u.status === "completed"
    ).length;

    const pendingTasks = allUpdates.filter(
      (u) => u.status !== "completed"
    ).length;

    const weekUpdates = allUpdates.filter(
      (u) => new Date(u.date) >= sevenDaysAgo
    );

    const monthUpdates = allUpdates.filter(
      (u) => new Date(u.date) >= thirtyDaysAgo
    );

    const weeklyProgress =
      weekUpdates.length > 0
        ? Math.round(
            (weekUpdates.filter((u) => u.status === "completed").length /
              weekUpdates.length) *
              100
          )
        : 0;

    const monthlyProgress =
      monthUpdates.length > 0
        ? Math.round(
            (monthUpdates.filter((u) => u.status === "completed").length /
              monthUpdates.length) *
              100
          )
        : 0;

    const avgPerformance =
      interns.length > 0
        ? Math.round(
            interns.reduce(
              (sum, intern) => sum + (intern.performanceScore || 0),
              0
            ) / interns.length
          )
        : 0;

    const totalHours = allUpdates.reduce(
      (sum, update) => sum + (update.hoursWorked || 0),
      0
    );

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

    // ---------- Weekly Data ----------

    const weeklyData = [];

    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(now.getTime() - i * DAY_MS);

      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(dayStart.getTime() + DAY_MS);

      const dayUpdates = allUpdates.filter((update) => {
        const updateDate = new Date(update.date);

        return updateDate >= dayStart && updateDate < dayEnd;
      });

      weeklyData.push({
        day: dayStart.toLocaleDateString("en-US", {
          weekday: "short",
        }),

        date: dayStart.toISOString().split("T")[0],

        completed: dayUpdates.filter(
          (update) => update.status === "completed"
        ).length,

        pending: dayUpdates.filter(
          (update) => update.status !== "completed"
        ).length,

        hours: dayUpdates.reduce(
          (sum, update) => sum + (update.hoursWorked || 0),
          0
        ),
      });
    }

    // ---------- Team Stats ----------

    const teamStats = teams.map((team) => {
      const teamUpdates = allUpdates.filter(
        (update) =>
          update.team &&
          update.team._id.toString() === team._id.toString()
      );

      const completed = teamUpdates.filter(
        (update) => update.status === "completed"
      ).length;

      const total = teamUpdates.length;

      return {
        name: team.name,

        completed,

        pending: total - completed,

        hours: teamUpdates.reduce(
          (sum, update) => sum + (update.hoursWorked || 0),
          0
        ),

        performance:
          total > 0
            ? Math.round((completed / total) * 100)
            : 0,
      };
    });

    // ---------- Task Status ----------

    const statusCounts = allUpdates.reduce((acc, update) => {
      acc[update.status] = (acc[update.status] || 0) + 1;

      return acc;
    }, {});

    const taskStatus = Object.entries(statusCounts).map(
      ([name, value]) => ({
        name,
        value,
      })
    );

    // ---------- Projects ----------

    const projectsForDashboard = projects
      .sort(
        (a, b) =>
          new Date(b.updatedAt) - new Date(a.updatedAt)
      )
      .slice(0, 10)
      .map((project) => ({
        _id: project._id,

        name: project.name,

        status: project.status,

        progress: project.progress || 0,

        team: project.team,
      }));

    // ---------- Intern Distribution ----------

    const distributionMap = {};

    interns.forEach((intern) => {
      const teamId = intern.team
        ? intern.team.toString()
        : "unassigned";

      distributionMap[teamId] =
        (distributionMap[teamId] || 0) + 1;
    });

    const internDistribution = Object.entries(
      distributionMap
    ).map(([teamId, value]) => {
      const team = teams.find(
        (team) => team._id.toString() === teamId
      );

      return {
        name: team ? team.name : "Unassigned",

        value,
      };
    });

    // ---------- Recent Activities ----------

    const recentActivities = allUpdates
      .sort(
        (a, b) =>
          new Date(b.createdAt) -
          new Date(a.createdAt)
      )
      .slice(0, 10);

    // ---------- Response ----------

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

        hours: {
          total: totalHours,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};