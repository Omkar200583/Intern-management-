<<<<<<< HEAD
import Team from '../models/Team.js';
import Intern from '../models/Intern.js';
import Project from '../models/Project.js';
import DailyUpdate from '../models/DailyUpdate.js';
import { generateExcel } from '../utils/excelExport.js';
import { generatePDF } from '../utils/pdfExport.js';

// टीम रिपोर्ट
export const getTeamReport = async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId).lean();
    if (!team) return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });

    const interns = await Intern.find({ team: team._id }).lean();
    const projects = await Project.find({ team: team._id }).lean();
    const updates = await DailyUpdate.find({ team: team._id }).lean();

    const completedTasks = updates.filter(u => u.status === 'completed').length;
    const pendingTasks = updates.filter(u => u.status !== 'completed').length;
    const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    const avgPerformance = interns.length > 0
      ? Math.round(interns.reduce((sum, i) => sum + (i.performanceScore || 0), 0) / interns.length)
      : 0;

    res.json({
      success: true,
      data: {
        team,
        interns,
        projects,
        stats: {
          totalInterns: interns.length,
          activeInterns: interns.filter(i => i.status === 'active').length,
          totalProjects: projects.length,
          completedProjects: projects.filter(p => p.status === 'completed').length,
          completedTasks,
          pendingTasks,
          totalHours,
          avgPerformance,
          totalUpdates: updates.length
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// इंटर्न रिपोर्ट
export const getInternReport = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.internId)
      .populate('team', 'name color')
      .populate('currentProject', 'name status')
      .lean();

    if (!intern) return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });

    const updates = await DailyUpdate.find({ intern: intern._id }).sort('-date').lean();

    const completedTasks = updates.filter(u => u.status === 'completed').length;
    const pendingTasks = updates.filter(u => u.status !== 'completed').length;
    const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    // आजपर्यंतचे दिवस
    const daysSinceJoining = Math.max(1, Math.ceil((Date.now() - new Date(intern.joiningDate)) / (1000 * 60 * 60 * 24)));
    const avgHoursPerDay = (totalHours / daysSinceJoining).toFixed(1);

    // शेवटच्या 7 दिवसांचे अपडेट्स
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyUpdates = updates.filter(u => new Date(u.date) >= weekAgo);
    const weeklyHours = weeklyUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    res.json({
      success: true,
      data: {
        intern,
        updates,
        stats: {
          completedTasks,
          pendingTasks,
          totalHours,
          avgHoursPerDay,
          weeklyHours,
          weeklyUpdates: weeklyUpdates.length,
          totalUpdates: updates.length,
          daysSinceJoining,
          productivity: daysSinceJoining > 0 ? Math.round((completedTasks / Math.max(1, updates.length)) * 100) : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// वीकली रिपोर्ट
export const getWeeklyReport = async (req, res) => {
  try {
    const { team, weekStart, weekEnd } = req.query;

    const dateFilter = {};
    if (weekStart) dateFilter.$gte = new Date(weekStart);
    if (weekEnd) dateFilter.$lte = new Date(weekEnd);

    const filter = { date: dateFilter };
    if (team) filter.team = team;

    const updates = await DailyUpdate.find(filter)
      .populate('intern', 'fullName photo team')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-date')
      .lean();

    // इंटर्ननुसार गट करा
    const byIntern = {};
    updates.forEach(u => {
      if (!byIntern[u.intern._id]) {
        byIntern[u.intern._id] = {
          intern: u.intern,
          team: u.team,
          updates: [],
          totalHours: 0,
          completedTasks: 0,
          pendingTasks: 0
        };
      }
      byIntern[u.intern._id].updates.push(u);
      byIntern[u.intern._id].totalHours += u.hoursWorked || 0;
      if (u.status === 'completed') byIntern[u.intern._id].completedTasks++;
      else byIntern[u.intern._id].pendingTasks++;
    });

    const internReports = Object.values(byIntern);

    res.json({
      success: true,
      data: {
        weekStart: weekStart || 'auto',
        weekEnd: weekEnd || 'auto',
        totalUpdates: updates.length,
        totalHours: updates.reduce((s, u) => s + (u.hoursWorked || 0), 0),
        totalCompleted: updates.filter(u => u.status === 'completed').length,
        totalPending: updates.filter(u => u.status !== 'completed').length,
        internReports
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// मासिक रिपोर्ट
export const getMonthlyReport = async (req, res) => {
  try {
    const { team, month, year } = req.query;

    const now = new Date();
    const m = month ? Number(month) - 1 : now.getMonth();
    const y = year ? Number(year) : now.getFullYear();

    const startDate = new Date(y, m, 1);
    const endDate = new Date(y, m + 1, 0, 23, 59, 59);

    const filter = { date: { $gte: startDate, $lte: endDate } };
    if (team) filter.team = team;

    const updates = await DailyUpdate.find(filter)
      .populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .sort('-date')
      .lean();

    // आठवड्यानुसार गट
    const byWeek = {};
    updates.forEach(u => {
      const d = new Date(u.date);
      const weekNum = Math.ceil(d.getDate() / 7);
      const key = `Week ${weekNum}`;
      if (!byWeek[key]) {
        byWeek[key] = { updates: [], totalHours: 0, completed: 0, pending: 0 };
      }
      byWeek[key].updates.push(u);
      byWeek[key].totalHours += u.hoursWorked || 0;
      if (u.status === 'completed') byWeek[key].completed++;
      else byWeek[key].pending++;
    });

    res.json({
      success: true,
      data: {
        month: startDate.toLocaleString('default', { month: 'long', year: 'numeric' }),
        totalUpdates: updates.length,
        totalHours: updates.reduce((s, u) => s + (u.hoursWorked || 0), 0),
        totalCompleted: updates.filter(u => u.status === 'completed').length,
        totalPending: updates.filter(u => u.status !== 'completed').length,
        weeklyBreakdown: byWeek
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// डॅशबोर्ड स्टॅट्स
export const getDashboardStats = async (req, res) => {
  try {
    const totalTeams = await Team.countDocuments({ status: 'active' });
    const totalInterns = await Intern.countDocuments({});
    const activeInterns = await Intern.countDocuments({ status: 'active' });
    const totalProjects = await Project.countDocuments({});
    const completedProjects = await Project.countDocuments({ status: 'completed' });

    const allUpdates = await DailyUpdate.find({}).lean();
    const completedTasks = allUpdates.filter(u => u.status === 'completed').length;
    const pendingTasks = allUpdates.filter(u => u.status !== 'completed').length;
    const totalHours = allUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    // शेवटच्या 7 दिवसांचे अपडेट्स
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyUpdates = allUpdates.filter(u => new Date(u.date) >= weekAgo);
    const weeklyCompleted = weeklyUpdates.filter(u => u.status === 'completed').length;
    const weeklyHours = weeklyUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    // शेल्या महिन्याचे
    const monthAgo = new Date(); monthAgo.setDate(monthAgo.getDate() - 30);
    const monthlyUpdates = allUpdates.filter(u => new Date(u.date) >= monthAgo);
    const monthlyCompleted = monthlyUpdates.filter(u => u.status === 'completed').length;
    const monthlyHours = monthlyUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    // सरासरी परफॉरमन्स
    const allInterns = await Intern.find({}).lean();
    const avgPerformance = allInterns.length > 0
      ? Math.round(allInterns.reduce((s, i) => s + (i.performanceScore || 0), 0) / allInterns.length)
      : 0;

    // टीमनुसार स्टॅट्स
    const teams = await Team.find({}).lean();
    const teamStats = await Promise.all(teams.map(async (t) => {
      const tInterns = await Intern.countDocuments({ team: t._id, status: 'active' });
      const tUpdates = await DailyUpdate.find({ team: t._id }).lean();
      const tCompleted = tUpdates.filter(u => u.status === 'completed').length;
      return {
        _id: t._id, name: t.name, color: t.color, icon: t.icon,
        internCount: tInterns,
        completedTasks: tCompleted,
        totalTasks: tUpdates.length
      };
    }));

    // प्रोजेक्ट प्रगती
    const projects = await Project.find({}).populate('team', 'name color').lean();

    // टास्क स्टेटस
    const taskStatus = {
      completed: completedTasks,
      inProgress: allUpdates.filter(u => u.status === 'in-progress').length,
      pending: allUpdates.filter(u => u.status === 'pending').length,
      blocked: allUpdates.filter(u => u.status === 'blocked').length
    };

    // अलीकडील क्रिया
    const recentUpdates = await DailyUpdate.find({})
      .populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-createdAt')
      .limit(10)
      .lean();

    // इंटर्न वितरण (टीमनुसार)
    const internDistribution = teamStats.map(t => ({ name: t.name, value: t.internCount, color: t.color }));

    // आठवड्यानुसार प्रगती (शेवटचे 7 दिवस)
    const weekDays = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59);
      const dayUpdates = allUpdates.filter(u => {
        const ud = new Date(u.date);
        return ud >= dayStart && ud <= dayEnd;
      });
      weekDays.push({
        day: d.toLocaleDateString('en', { weekday: 'short' }),
        tasks: dayUpdates.length,
        completed: dayUpdates.filter(u => u.status === 'completed').length,
        hours: dayUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0)
      });
    }

    res.json({
      success: true,
      data: {
        kpis: {
          totalTeams, totalInterns, activeInterns, totalProjects,
          completedTasks, pendingTasks, weeklyProgress: weeklyCompleted,
          monthlyProgress: monthlyCompleted, avgPerformance
        },
        weeklyData: weekDays,
        teamStats,
        projects,
        taskStatus,
        internDistribution,
        recentActivities: recentUpdates,
        hours: { total: totalHours, weekly: weeklyHours, monthly: monthlyHours }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Excel एक्सपोर्ट
export const exportExcel = async (req, res) => {
  try {
    const { type, teamId, internId, dateFrom, dateTo } = req.query;

    let data = [];
    let filename = 'report';

    if (type === 'team' && teamId) {
      const result = await getTeamReportData(teamId);
      data = result;
      filename = `team-report-${teamId}`;
    } else if (type === 'intern' && internId) {
      const result = await getInternReportData(internId);
      data = result;
      filename = `intern-report-${internId}`;
    } else {
      // सर्व अपडेट्स
      const filter = {};
      if (dateFrom || dateTo) {
        filter.date = {};
        if (dateFrom) filter.date.$gte = new Date(dateFrom);
        if (dateTo) filter.date.$lte = new Date(dateTo);
      }
      const updates = await DailyUpdate.find(filter)
        .populate('intern', 'fullName email')
        .populate('team', 'name')
        .populate('project', 'name')
        .sort('-date')
        .lean();
      data = updates.map(u => ({
        Date: new Date(u.date).toLocaleDateString(),
        Intern: u.intern?.fullName || '',
        Email: u.intern?.email || '',
        Team: u.team?.name || '',
        Project: u.project?.name || '',
        Module: u.module || '',
        Task: u.task || '',
        Description: u.description || '',
        'Hours Worked': u.hoursWorked || 0,
        Status: u.status || '',
        Priority: u.priority || '',
        Remarks: u.remarks || ''
      }));
      filename = 'all-updates-report';
    }

    const buffer = await generateExcel(data, filename);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PDF एक्सपोर्ट
export const exportPDF = async (req, res) => {
  try {
    const { type, teamId, internId, dateFrom, dateTo } = req.query;

    let reportData = {};
    let title = 'Report';

    if (type === 'team' && teamId) {
      const team = await Team.findById(teamId).lean();
      const interns = await Intern.find({ team: teamId }).lean();
      const updates = await DailyUpdate.find({ team: teamId }).lean();
      reportData = {
        title: team.name + ' - Team Report',
        info: [
          ['Team Name', team.name],
          ['Description', team.description || '-'],
          ['Team Lead', team.teamLead || '-'],
          ['Total Interns', String(interns.length)],
          ['Active Interns', String(interns.filter(i => i.status === 'active').length)],
          ['Total Updates', String(updates.length)],
          ['Completed Tasks', String(updates.filter(u => u.status === 'completed').length)],
          ['Pending Tasks', String(updates.filter(u => u.status !== 'completed').length)],
          ['Total Hours', String(updates.reduce((s, u) => s + (u.hoursWorked || 0), 0))]
        ],
        tableHeaders: ['Name', 'Email', 'Status', 'Performance'],
        tableRows: interns.map(i => [i.fullName, i.email, i.status, String(i.performanceScore || 0) + '%'])
      };
    } else if (type === 'intern' && internId) {
      const intern = await Intern.findById(internId).populate('team', 'name').lean();
      const updates = await DailyUpdate.find({ intern: internId }).sort('-date').lean();
      reportData = {
        title: intern.fullName + ' - Intern Report',
        info: [
          ['Name', intern.fullName],
          ['Email', intern.email],
          ['Phone', intern.phone || '-'],
          ['College', intern.college || '-'],
          ['Team', intern.team?.name || '-'],
          ['Designation', intern.designation || '-'],
          ['Joining Date', new Date(intern.joiningDate).toLocaleDateString()],
          ['Status', intern.status],
          ['Total Updates', String(updates.length)],
          ['Completed Tasks', String(updates.filter(u => u.status === 'completed').length)],
          ['Total Hours', String(updates.reduce((s, u) => s + (u.hoursWorked || 0), 0))],
          ['Performance', String(intern.performanceScore || 0) + '%']
        ],
        tableHeaders: ['Date', 'Task', 'Status', 'Hours'],
        tableRows: updates.slice(0, 50).map(u => [
          new Date(u.date).toLocaleDateString(),
          u.task || u.description || '-',
          u.status,
          String(u.hoursWorked || 0)
        ])
      };
    } else {
      const teams = await Team.find({}).lean();
      const interns = await Intern.find({}).populate('team', 'name').lean();
      reportData = {
        title: 'Overall Dashboard Report',
        info: [
          ['Total Teams', String(teams.length)],
          ['Total Interns', String(interns.length)],
          ['Active Interns', String(interns.filter(i => i.status === 'active').length)],
          ['Generated On', new Date().toLocaleString()]
        ],
        tableHeaders: ['Name', 'Email', 'Team', 'Status', 'Performance'],
        tableRows: interns.map(i => [
          i.fullName, i.email, i.team?.name || '-', i.status, String(i.performanceScore || 0) + '%'
        ])
      };
    }

    const pdfBuffer = await generatePDF(reportData);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${reportData.title.replace(/\s+/g, '-').toLowerCase()}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// हेल्पर फंक्शन्स
async function getTeamReportData(teamId) {
  const interns = await Intern.find({ team: teamId }).populate('team', 'name').lean();
  return interns.map(i => ({
    Name: i.fullName,
    Email: i.email,
    Phone: i.phone || '',
    College: i.college || '',
    Team: i.team?.name || '',
    Status: i.status,
    'Performance Score': i.performanceScore || 0,
    'Total Hours': i.totalHoursWorked || 0,
    'Joining Date': new Date(i.joiningDate).toLocaleDateString()
  }));
}

async function getInternReportData(internId) {
  const updates = await DailyUpdate.find({ intern: internId })
    .populate('project', 'name')
    .populate('team', 'name')
    .sort('-date')
    .lean();
  return updates.map(u => ({
    Date: new Date(u.date).toLocaleDateString(),
    Project: u.project?.name || '',
    Module: u.module || '',
    Task: u.task || '',
    Description: u.description || '',
    'Hours Worked': u.hoursWorked || 0,
    Status: u.status,
    Priority: u.priority,
    Remarks: u.remarks || ''
  }));
=======
import Team from '../models/Team.js';
import Intern from '../models/Intern.js';
import Project from '../models/Project.js';
import DailyUpdate from '../models/DailyUpdate.js';
import { generateExcel } from '../utils/excelExport.js';
import { generatePDF } from '../utils/pdfExport.js';

// टीम रिपोर्ट
export const getTeamReport = async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId).lean();
    if (!team) return res.status(404).json({ success: false, message: 'टीम सापडली नाही' });

    const interns = await Intern.find({ team: team._id }).lean();
    const projects = await Project.find({ team: team._id }).lean();
    const updates = await DailyUpdate.find({ team: team._id }).lean();

    const completedTasks = updates.filter(u => u.status === 'completed').length;
    const pendingTasks = updates.filter(u => u.status !== 'completed').length;
    const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
    const avgPerformance = interns.length > 0
      ? Math.round(interns.reduce((sum, i) => sum + (i.performanceScore || 0), 0) / interns.length)
      : 0;

    res.json({
      success: true,
      data: {
        team,
        interns,
        projects,
        stats: {
          totalInterns: interns.length,
          activeInterns: interns.filter(i => i.status === 'active').length,
          totalProjects: projects.length,
          completedProjects: projects.filter(p => p.status === 'completed').length,
          completedTasks,
          pendingTasks,
          totalHours,
          avgPerformance,
          totalUpdates: updates.length
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// इंटर्न रिपोर्ट
export const getInternReport = async (req, res) => {
  try {
    const intern = await Intern.findById(req.params.internId)
      .populate('team', 'name color')
      .populate('currentProject', 'name status')
      .lean();

    if (!intern) return res.status(404).json({ success: false, message: 'इंटर्न सापडला नाही' });

    const updates = await DailyUpdate.find({ intern: intern._id }).sort('-date').lean();

    const completedTasks = updates.filter(u => u.status === 'completed').length;
    const pendingTasks = updates.filter(u => u.status !== 'completed').length;
    const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    // आजपर्यंतचे दिवस
    const daysSinceJoining = Math.max(1, Math.ceil((Date.now() - new Date(intern.joiningDate)) / (1000 * 60 * 60 * 24)));
    const avgHoursPerDay = (totalHours / daysSinceJoining).toFixed(1);

    // शेवटच्या 7 दिवसांचे अपडेट्स
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyUpdates = updates.filter(u => new Date(u.date) >= weekAgo);
    const weeklyHours = weeklyUpdates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

    res.json({
      success: true,
      data: {
        intern,
        updates,
        stats: {
          completedTasks,
          pendingTasks,
          totalHours,
          avgHoursPerDay,
          weeklyHours,
          weeklyUpdates: weeklyUpdates.length,
          totalUpdates: updates.length,
          daysSinceJoining,
          productivity: daysSinceJoining > 0 ? Math.round((completedTasks / Math.max(1, updates.length)) * 100) : 0
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// वीकली रिपोर्ट
export const getWeeklyReport = async (req, res) => {
  try {
    const { team, weekStart, weekEnd } = req.query;

    const dateFilter = {};
    if (weekStart) dateFilter.$gte = new Date(weekStart);
    if (weekEnd) dateFilter.$lte = new Date(weekEnd);

    const filter = { date: dateFilter };
    if (team) filter.team = team;

    const updates = await DailyUpdate.find(filter)
      .populate('intern', 'fullName photo team')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-date')
      .lean();

    // इंटर्ननुसार गट करा
    const byIntern = {};
    updates.forEach(u => {
      if (!byIntern[u.intern._id]) {
        byIntern[u.intern._id] = {
          intern: u.intern,
          team: u.team,
          updates: [],
          totalHours: 0,
          completedTasks: 0,
          pendingTasks: 0
        };
      }
      byIntern[u.intern._id].updates.push(u);
      byIntern[u.intern._id].totalHours += u.hoursWorked || 0;
      if (u.status === 'completed') byIntern[u.intern._id].completedTasks++;
      else byIntern[u.intern._id].pendingTasks++;
    });

    const internReports = Object.values(byIntern);

    res.json({
      success: true,
      data: {
        weekStart: weekStart || 'auto',
        weekEnd: weekEnd || 'auto',
        totalUpdates: updates.length,
        totalHours: updates.reduce((s, u) => s + (u.hoursWorked || 0), 0),
        totalCompleted: updates.filter(u => u.status === 'completed').length,
        totalPending: updates.filter(u => u.status !== 'completed').length,
        internReports
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// मासिक रिपोर्ट
export const getMonthlyReport = async (req, res) => {
  try {
    const { team, month, year } = req.query;

    const now = new Date();
    const m = month ? Number(month) - 1 : now.getMonth();
    const y = year ? Number(year) : now.getFullYear();

    const startDate = new Date(y, m, 1);
    const endDate = new Date(y, m + 1, 0, 23, 59, 59);

    const filter = { date: { $gte: startDate, $lte: endDate } };
    if (team) filter.team = team;

    const updates = await DailyUpdate.find(filter)
      .populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .sort('-date')
      .lean();

    // आठवड्यानुसार गट
    const byWeek = {};
    updates.forEach(u => {
      const d = new Date(u.date);
      const weekNum = Math.ceil(d.getDate() / 7);
      const key = `Week ${weekNum}`;
      if (!byWeek[key]) {
        byWeek[key] = { updates: [], totalHours: 0, completed: 0, pending: 0 };
      }
      byWeek[key].updates.push(u);
      byWeek[key].totalHours += u.hoursWorked || 0;
      if (u.status === 'completed') byWeek[key].completed++;
      else byWeek[key].pending++;
    });

    res.json({
      success: true,
      data: {
        month: startDate.toLocaleString('default', { month: 'long', year: 'numeric' }),
        totalUpdates: updates.length,
        totalHours: updates.reduce((s, u) => s + (u.hoursWorked || 0), 0),
        totalCompleted: updates.filter(u => u.status === 'completed').length,
        totalPending: updates.filter(u => u.status !== 'completed').length,
        weeklyBreakdown: byWeek
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// डॅशबोर्ड स्टॅट्स
export const getDashboardStats = async (req, res) => {
  try {
    const totalTeams = await Team.countDocuments({ status: 'active' });
    const totalInterns = await Intern.countDocuments({});
    const activeInterns = await Intern.countDocuments({ status: 'active' });
    const totalProjects = await Project.countDocuments({});
    const completedProjects = await Project.countDocuments({ status: 'completed' });

    const allUpdates = await DailyUpdate.find({}).lean();
    const completedTasks = allUpdates.filter(u => u.status === 'completed').length;
    const pendingTasks = allUpdates.filter(u => u.status !== 'completed').length;
    const totalHours = allUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    // शेवटच्या 7 दिवसांचे अपडेट्स
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyUpdates = allUpdates.filter(u => new Date(u.date) >= weekAgo);
    const weeklyCompleted = weeklyUpdates.filter(u => u.status === 'completed').length;
    const weeklyHours = weeklyUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    // शेल्या महिन्याचे
    const monthAgo = new Date(); monthAgo.setDate(monthAgo.getDate() - 30);
    const monthlyUpdates = allUpdates.filter(u => new Date(u.date) >= monthAgo);
    const monthlyCompleted = monthlyUpdates.filter(u => u.status === 'completed').length;
    const monthlyHours = monthlyUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    // सरासरी परफॉरमन्स
    const allInterns = await Intern.find({}).lean();
    const avgPerformance = allInterns.length > 0
      ? Math.round(allInterns.reduce((s, i) => s + (i.performanceScore || 0), 0) / allInterns.length)
      : 0;

    // टीमनुसार स्टॅट्स
    const teams = await Team.find({}).lean();
    const teamStats = await Promise.all(teams.map(async (t) => {
      const tInterns = await Intern.countDocuments({ team: t._id, status: 'active' });
      const tUpdates = await DailyUpdate.find({ team: t._id }).lean();
      const tCompleted = tUpdates.filter(u => u.status === 'completed').length;
      return {
        _id: t._id, name: t.name, color: t.color, icon: t.icon,
        internCount: tInterns,
        completedTasks: tCompleted,
        totalTasks: tUpdates.length
      };
    }));

    // प्रोजेक्ट प्रगती
    const projects = await Project.find({}).populate('team', 'name color').lean();

    // टास्क स्टेटस
    const taskStatus = {
      completed: completedTasks,
      inProgress: allUpdates.filter(u => u.status === 'in-progress').length,
      pending: allUpdates.filter(u => u.status === 'pending').length,
      blocked: allUpdates.filter(u => u.status === 'blocked').length
    };

    // अलीकडील क्रिया
    const recentUpdates = await DailyUpdate.find({})
      .populate('intern', 'fullName photo')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-createdAt')
      .limit(10)
      .lean();

    // इंटर्न वितरण (टीमनुसार)
    const internDistribution = teamStats.map(t => ({ name: t.name, value: t.internCount, color: t.color }));

    // आठवड्यानुसार प्रगती (शेवटचे 7 दिवस)
    const weekDays = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59);
      const dayUpdates = allUpdates.filter(u => {
        const ud = new Date(u.date);
        return ud >= dayStart && ud <= dayEnd;
      });
      weekDays.push({
        day: d.toLocaleDateString('en', { weekday: 'short' }),
        tasks: dayUpdates.length,
        completed: dayUpdates.filter(u => u.status === 'completed').length,
        hours: dayUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0)
      });
    }

    res.json({
      success: true,
      data: {
        kpis: {
          totalTeams, totalInterns, activeInterns, totalProjects,
          completedTasks, pendingTasks, weeklyProgress: weeklyCompleted,
          monthlyProgress: monthlyCompleted, avgPerformance
        },
        weeklyData: weekDays,
        teamStats,
        projects,
        taskStatus,
        internDistribution,
        recentActivities: recentUpdates,
        hours: { total: totalHours, weekly: weeklyHours, monthly: monthlyHours }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Excel एक्सपोर्ट
export const exportExcel = async (req, res) => {
  try {
    const { type, teamId, internId, dateFrom, dateTo } = req.query;

    let data = [];
    let filename = 'report';

    if (type === 'team' && teamId) {
      const result = await getTeamReportData(teamId);
      data = result;
      filename = `team-report-${teamId}`;
    } else if (type === 'intern' && internId) {
      const result = await getInternReportData(internId);
      data = result;
      filename = `intern-report-${internId}`;
    } else {
      // सर्व अपडेट्स
      const filter = {};
      if (dateFrom || dateTo) {
        filter.date = {};
        if (dateFrom) filter.date.$gte = new Date(dateFrom);
        if (dateTo) filter.date.$lte = new Date(dateTo);
      }
      const updates = await DailyUpdate.find(filter)
        .populate('intern', 'fullName email')
        .populate('team', 'name')
        .populate('project', 'name')
        .sort('-date')
        .lean();
      data = updates.map(u => ({
        Date: new Date(u.date).toLocaleDateString(),
        Intern: u.intern?.fullName || '',
        Email: u.intern?.email || '',
        Team: u.team?.name || '',
        Project: u.project?.name || '',
        Module: u.module || '',
        Task: u.task || '',
        Description: u.description || '',
        'Hours Worked': u.hoursWorked || 0,
        Status: u.status || '',
        Priority: u.priority || '',
        Remarks: u.remarks || ''
      }));
      filename = 'all-updates-report';
    }

    const buffer = await generateExcel(data, filename);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
    res.send(buffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PDF एक्सपोर्ट
export const exportPDF = async (req, res) => {
  try {
    const { type, teamId, internId, dateFrom, dateTo } = req.query;

    let reportData = {};
    let title = 'Report';

    if (type === 'team' && teamId) {
      const team = await Team.findById(teamId).lean();
      const interns = await Intern.find({ team: teamId }).lean();
      const updates = await DailyUpdate.find({ team: teamId }).lean();
      reportData = {
        title: team.name + ' - Team Report',
        info: [
          ['Team Name', team.name],
          ['Description', team.description || '-'],
          ['Team Lead', team.teamLead || '-'],
          ['Total Interns', String(interns.length)],
          ['Active Interns', String(interns.filter(i => i.status === 'active').length)],
          ['Total Updates', String(updates.length)],
          ['Completed Tasks', String(updates.filter(u => u.status === 'completed').length)],
          ['Pending Tasks', String(updates.filter(u => u.status !== 'completed').length)],
          ['Total Hours', String(updates.reduce((s, u) => s + (u.hoursWorked || 0), 0))]
        ],
        tableHeaders: ['Name', 'Email', 'Status', 'Performance'],
        tableRows: interns.map(i => [i.fullName, i.email, i.status, String(i.performanceScore || 0) + '%'])
      };
    } else if (type === 'intern' && internId) {
      const intern = await Intern.findById(internId).populate('team', 'name').lean();
      const updates = await DailyUpdate.find({ intern: internId }).sort('-date').lean();
      reportData = {
        title: intern.fullName + ' - Intern Report',
        info: [
          ['Name', intern.fullName],
          ['Email', intern.email],
          ['Phone', intern.phone || '-'],
          ['College', intern.college || '-'],
          ['Team', intern.team?.name || '-'],
          ['Designation', intern.designation || '-'],
          ['Joining Date', new Date(intern.joiningDate).toLocaleDateString()],
          ['Status', intern.status],
          ['Total Updates', String(updates.length)],
          ['Completed Tasks', String(updates.filter(u => u.status === 'completed').length)],
          ['Total Hours', String(updates.reduce((s, u) => s + (u.hoursWorked || 0), 0))],
          ['Performance', String(intern.performanceScore || 0) + '%']
        ],
        tableHeaders: ['Date', 'Task', 'Status', 'Hours'],
        tableRows: updates.slice(0, 50).map(u => [
          new Date(u.date).toLocaleDateString(),
          u.task || u.description || '-',
          u.status,
          String(u.hoursWorked || 0)
        ])
      };
    } else {
      const teams = await Team.find({}).lean();
      const interns = await Intern.find({}).populate('team', 'name').lean();
      reportData = {
        title: 'Overall Dashboard Report',
        info: [
          ['Total Teams', String(teams.length)],
          ['Total Interns', String(interns.length)],
          ['Active Interns', String(interns.filter(i => i.status === 'active').length)],
          ['Generated On', new Date().toLocaleString()]
        ],
        tableHeaders: ['Name', 'Email', 'Team', 'Status', 'Performance'],
        tableRows: interns.map(i => [
          i.fullName, i.email, i.team?.name || '-', i.status, String(i.performanceScore || 0) + '%'
        ])
      };
    }

    const pdfBuffer = await generatePDF(reportData);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${reportData.title.replace(/\s+/g, '-').toLowerCase()}.pdf"`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// हेल्पर फंक्शन्स
async function getTeamReportData(teamId) {
  const interns = await Intern.find({ team: teamId }).populate('team', 'name').lean();
  return interns.map(i => ({
    Name: i.fullName,
    Email: i.email,
    Phone: i.phone || '',
    College: i.college || '',
    Team: i.team?.name || '',
    Status: i.status,
    'Performance Score': i.performanceScore || 0,
    'Total Hours': i.totalHoursWorked || 0,
    'Joining Date': new Date(i.joiningDate).toLocaleDateString()
  }));
}

async function getInternReportData(internId) {
  const updates = await DailyUpdate.find({ intern: internId })
    .populate('project', 'name')
    .populate('team', 'name')
    .sort('-date')
    .lean();
  return updates.map(u => ({
    Date: new Date(u.date).toLocaleDateString(),
    Project: u.project?.name || '',
    Module: u.module || '',
    Task: u.task || '',
    Description: u.description || '',
    'Hours Worked': u.hoursWorked || 0,
    Status: u.status,
    Priority: u.priority,
    Remarks: u.remarks || ''
  }));
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}