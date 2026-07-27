import Team from '../models/Team.js';
import Intern from '../models/Intern.js';
import Project from '../models/Project.js';
import DailyUpdate from '../models/DailyUpdate.js';
import Report from '../models/Report.js';
import { generateExcel } from '../utils/excelExport.js';
import { generatePDF, generateTeamPDF } from '../utils/pdfExport.js';
import { createRequire } from 'module';
import cron from 'node-cron';

// archiver v8's ESM export is broken (github.com/archiverjs/node-archiver/issues/846) —
// load it via CJS require instead of a normal import.
const require = createRequire(import.meta.url);
const archiver = require('archiver');
import PDFDocument from 'pdfkit';

// Safely pull a display name from an intern doc, whatever field it actually uses
function getInternName(intern) {
  if (!intern) return 'Unknown';
  if (typeof intern === 'string') return intern;
  return intern.fullName || intern.name || 'Unknown';
}

// Safely pull a display name from ANY person-like object (intern or teamLead)
function getPersonName(value) {
  if (!value) return '-';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') return value.fullName || value.name || '-';
  return '-';
}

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

    const daysSinceJoining = Math.max(1, Math.ceil((Date.now() - new Date(intern.joiningDate)) / (1000 * 60 * 60 * 24)));
    const avgHoursPerDay = (totalHours / daysSinceJoining).toFixed(1);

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
      .populate('intern', 'fullName name photo team')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-date')
      .lean();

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
      .populate('intern', 'fullName name photo')
      .populate('team', 'name color')
      .sort('-date')
      .lean();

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

    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
    const weeklyUpdates = allUpdates.filter(u => new Date(u.date) >= weekAgo);
    const weeklyCompleted = weeklyUpdates.filter(u => u.status === 'completed').length;
    const weeklyHours = weeklyUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    const monthAgo = new Date(); monthAgo.setDate(monthAgo.getDate() - 30);
    const monthlyUpdates = allUpdates.filter(u => new Date(u.date) >= monthAgo);
    const monthlyCompleted = monthlyUpdates.filter(u => u.status === 'completed').length;
    const monthlyHours = monthlyUpdates.reduce((s, u) => s + (u.hoursWorked || 0), 0);

    const allInterns = await Intern.find({}).lean();
    const avgPerformance = allInterns.length > 0
      ? Math.round(allInterns.reduce((s, i) => s + (i.performanceScore || 0), 0) / allInterns.length)
      : 0;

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

    const projects = await Project.find({}).populate('team', 'name color').lean();

    const taskStatus = {
      completed: completedTasks,
      inProgress: allUpdates.filter(u => u.status === 'in-progress').length,
      pending: allUpdates.filter(u => u.status === 'pending').length,
      blocked: allUpdates.filter(u => u.status === 'blocked').length
    };

    const recentUpdates = await DailyUpdate.find({})
      .populate('intern', 'fullName name photo')
      .populate('team', 'name color')
      .populate('project', 'name')
      .sort('-createdAt')
      .limit(10)
      .lean();

    const internDistribution = teamStats.map(t => ({ name: t.name, value: t.internCount, color: t.color }));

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
      const filter = {};
      if (dateFrom || dateTo) {
        filter.date = {};
        if (dateFrom) filter.date.$gte = new Date(dateFrom);
        if (dateTo) filter.date.$lte = new Date(dateTo);
      }
      const updates = await DailyUpdate.find(filter)
        .populate('intern', 'fullName name email')
        .populate('team', 'name')
        .populate('project', 'name')
        .sort('-date')
        .lean();
      data = updates.map(u => ({
        Date: new Date(u.date).toLocaleDateString(),
        Intern: getInternName(u.intern),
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

    if (type === 'team' && teamId) {
      const team = await Team.findById(teamId).lean();
      const interns = await Intern.find({ team: teamId }).lean();
      const updates = await DailyUpdate.find({ team: teamId }).lean();
      reportData = {
        title: team.name + ' - Team Report',
        info: [
          ['Team Name', team.name],
          ['Description', team.description || '-'],
          ['Team Lead', getPersonName(team.teamLead)],
          ['Total Interns', String(interns.length)],
          ['Active Interns', String(interns.filter(i => i.status === 'active').length)],
          ['Total Updates', String(updates.length)],
          ['Completed Tasks', String(updates.filter(u => u.status === 'completed').length)],
          ['Pending Tasks', String(updates.filter(u => u.status !== 'completed').length)],
          ['Total Hours', String(updates.reduce((s, u) => s + (u.hoursWorked || 0), 0))]
        ],
        tableHeaders: ['Name', 'Email', 'Status', 'Performance'],
        tableRows: interns.map(i => [getInternName(i), i.email, i.status, String(i.performanceScore || 0) + '%'])
      };
    } else if (type === 'intern' && internId) {
      const intern = await Intern.findById(internId).populate('team', 'name').lean();
      const updates = await DailyUpdate.find({ intern: internId }).sort('-date').lean();
      reportData = {
        title: getInternName(intern) + ' - Intern Report',
        info: [
          ['Name', getInternName(intern)],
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
          getInternName(i), i.email, i.team?.name || '-', i.status, String(i.performanceScore || 0) + '%'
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

// -------------------------------------------------------------------------
// सर्व टीम्सच्या डिटेल अपडेट्सची PDF (ZIP, टीमनुसार वेगळी फाईल) — डाउनलोड
// GET /api/reports/export/all-teams-pdf
// -------------------------------------------------------------------------
export const exportAllTeamsPDF = async (req, res) => {
  try {
    const teams = await Team.find({}).lean();

    if (!teams.length) {
      return res.status(404).json({ success: false, message: 'टीम्स सापडल्या नाहीत' });
    }

    const zipName = `all-teams-updates-${new Date().toISOString().split('T')[0]}.zip`;
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipName}"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.on('error', (err) => {
      console.error('Archive error:', err);
      if (!res.headersSent) res.status(500).json({ success: false, message: err.message });
    });
    archive.pipe(res);

    for (const team of teams) {
      const [interns, updates] = await Promise.all([
        Intern.find({ team: team._id }).lean(),
        DailyUpdate.find({ team: team._id })
          .populate('intern', 'fullName name photo')
          .populate('project', 'name')
          .sort('-date')
          .lean()
      ]);

      const pdfBuffer = await generateTeamPDF(team.name, interns, updates);
      const safeName = (team.name || String(team._id)).replace(/[^a-zA-Z0-9_-]/g, '_');
      archive.append(pdfBuffer, { name: `${safeName}-daily-updates.pdf` });
    }

    await archive.finalize();
  } catch (error) {
    console.error('Export All Teams PDF Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

// -------------------------------------------------------------------------
// Helper: fetch full team data (team + interns + de-duplicated updates)
// Matches updates by team field OR by any intern belonging to that team,
// so an update saved without "Team" explicitly picked still shows up.
// -------------------------------------------------------------------------
async function getFullTeamData(team) {
  const interns = await Intern.find({ team: team._id }).lean();
  const internIds = interns.map(i => i._id);

  const rawUpdates = await DailyUpdate.find({
    $or: [
      { team: team._id },
      { intern: { $in: internIds } }
    ]
  })
    .populate('intern', 'fullName name photo')
    .populate('project', 'name')
    .sort('-date')
    .lean();

  const seen = new Set();
  const updates = rawUpdates.filter(u => {
    const key = String(u._id);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { interns, updates };
}

// -------------------------------------------------------------------------
// सर्व टीम्सच्या डिटेल अपडेट्सची ONE PDF — डाउनलोड (Proper Spacing - No Big Gaps)
// GET /api/reports/export/all-teams-pdf-single
// -------------------------------------------------------------------------
export const exportAllTeamsSinglePDF = async (req, res) => {
  try {
    const teams = await Team.find({}).sort('name').lean();

    if (!teams.length) {
      return res.status(404).json({ success: false, message: 'टीम्स सापडल्या नाहीत' });
    }

    // Pre-fetch every team's data ONCE
    const teamBlocks = [];
    let grandUpdates = 0, grandCompleted = 0, grandPending = 0, grandHours = 0;
    for (const team of teams) {
      const { updates } = await getFullTeamData(team);
      const completed = updates.filter(u => u.status === 'completed').length;
      const pending = updates.length - completed;
      const hours = updates.reduce((s, u) => s + (u.hoursWorked || 0), 0);
      grandUpdates += updates.length;
      grandCompleted += completed;
      grandPending += pending;
      grandHours += hours;
      teamBlocks.push({ team, updates, completed, pending, hours });
    }

    const doc = new PDFDocument({ size: 'A4', margin: 40, bufferPages: true });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));

    const donePromise = new Promise((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
    });

    const PAGE_WIDTH = doc.page.width - 80; 
    const PAGE_BOTTOM = doc.page.height - 40; 

    // ---------------- Title ----------------
    doc.fontSize(18).font('Helvetica-Bold').fillColor('#000')
      .text('All Teams - Daily Updates Report', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica').fillColor('#333')
      .text(`Generated: ${new Date().toLocaleString('en-IN')}`, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#000')
      .text(
        `Teams: ${teams.length} | Updates: ${grandUpdates} | Completed: ${grandCompleted} | Pending: ${grandPending} | Hours: ${grandHours}`,
        { align: 'center' }
      );
    doc.moveDown(1);
    doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).strokeColor('#000').lineWidth(1).stroke();
    doc.moveDown(1.2);

    // ---------------- Per-team sections ----------------
    teamBlocks.forEach(({ team, updates, completed, pending, hours }, teamIdx) => {
      
      // Estimate minimum room needed for team header
      const minRoomNeeded = 80; 
      if (teamIdx > 0) {
        if (doc.y + minRoomNeeded > PAGE_BOTTOM) {
          doc.addPage();
        } else {
          // Normal gap between two teams
          doc.moveDown(1.2);
          doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).strokeColor('#ccc').lineWidth(0.5).stroke();
          doc.moveDown(1.2);
        }
      }

      // Team Header (Font Size 16 as requested)
      doc.fontSize(16).font('Helvetica-Bold').fillColor('#000')
        .text(team.name || 'Unnamed Team');
      doc.moveDown(0.5);

      // Team Stats (Font Size 12)
      doc.fontSize(10).font('Helvetica').fillColor('#333')
        .text(`Team Lead: ${getPersonName(team.teamLead)} | Updates: ${updates.length} | Completed: ${completed} | Pending: ${pending} | Hours: ${hours}`);
      doc.moveDown(0.4);

      if (team.description) {
        doc.fontSize(9).font('Helvetica-Oblique').fillColor('#555')
          .text(team.description, { width: PAGE_WIDTH });
        doc.moveDown(0.5);
      }

      // Divider line
      doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).strokeColor('#000').lineWidth(0.5).stroke();
      doc.moveDown(0.8);

      if (!updates.length) {
        doc.fontSize(10).font('Helvetica-Oblique').fillColor('#888').text('No updates recorded for this team.');
        return; // Move to next team
      }

      updates.forEach((u, idx) => {
        // Estimate height for pagination
        const estLines = 4 + (u.description ? Math.ceil(u.description.length / 100) + 1 : 0) + (u.remarks ? Math.ceil(u.remarks.length / 100) + 1 : 0);
        const estHeight = estLines * 13 + 15;
        if (doc.y + estHeight > PAGE_BOTTOM) {
          doc.addPage();
        }

        // Date + Intern Name (Font Size 14 as requested)
        doc.fontSize(14).font('Helvetica-Bold').fillColor('#000')
          .text(`${idx + 1}. ${new Date(u.date).toLocaleDateString('en-IN')}  —  ${getPersonName(u.intern)}`);
        doc.moveDown(0.4);

        // Project & Task Details (Font Size 12)
        doc.fontSize(10).font('Helvetica').fillColor('#333')
          .text(`Project: ${u.project?.name || '-'}  |  Module: ${u.module || '-'}`);
        doc.text(`Task: ${u.task || '-'}`);
        doc.text(`Hours: ${u.hoursWorked || 0}h  |  Status: ${u.status || '-'}  |  Priority: ${u.priority || '-'}`);
        doc.moveDown(0.6);

        // Description and Remarks with tight but readable spacing
        if (u.description) {
          doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text('Description:');
          doc.moveDown(0.2);
          doc.fontSize(10).font('Helvetica').fillColor('#333').text(u.description, { width: PAGE_WIDTH, lineGap: 3 });
          doc.moveDown(0.6);
        }
        if (u.remarks) {
          doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text('Remarks:');
          doc.moveDown(0.2);
          doc.fontSize(10).font('Helvetica').fillColor('#333').text(u.remarks, { width: PAGE_WIDTH, lineGap: 3 });
          doc.moveDown(0.8);
        }
      });
    });

    // ---------------- Page Numbers ----------------
    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      doc.fontSize(8).fillColor('#888').text(`Page ${i + 1} of ${pageCount}`, 40, doc.page.height - 20, { align: 'center' });
    }

    doc.end();
    const pdfBuffer = await donePromise;

    const filename = `all-teams-updates-report-${new Date().toISOString().split('T')[0]}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Export All Teams Single PDF Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

// -------------------------------------------------------------------------
// LIVE REPORT (JSON, no download) — reads from a saved snapshot (Report doc).
// Snapshot regenerates automatically every midnight, or on demand.
// -------------------------------------------------------------------------

async function generateAllTeamsSnapshot() {
  const teams = await Team.find({}).sort('name').lean();

  const teamBlocks = await Promise.all(teams.map(async (team) => {
    const { interns, updates } = await getFullTeamData(team);

    const totalHours = updates.reduce((s, u) => s + (u.hoursWorked || 0), 0);
    const completed = updates.filter(u => u.status === 'completed').length;
    const pending = updates.length - completed;

    return {
      team: {
        _id: team._id,
        name: team.name,
        teamLead: getPersonName(team.teamLead),
        description: team.description || null,
        color: team.color || null
      },
      stats: { totalInterns: interns.length, totalUpdates: updates.length, completed, pending, totalHours },
      updates: updates.map(u => ({
        _id: u._id,
        date: u.date,
        intern: getPersonName(u.intern),
        project: u.project?.name || '-',
        module: u.module || '-',
        task: u.task || '-',
        hoursWorked: u.hoursWorked || 0,
        status: u.status,
        priority: u.priority,
        description: u.description || '',
        remarks: u.remarks || ''
      }))
    };
  }));

  const report = await Report.create({
    type: 'overall',
    title: `All Teams Live Report - ${new Date().toLocaleDateString('en-IN')}`,
    data: { teams: teamBlocks },
    generatedBy: 'cron-midnight'
  });

  return report;
}

// Every day at 00:00 server time — regenerate the snapshot
cron.schedule('0 0 * * *', async () => {
  try {
    await generateAllTeamsSnapshot();
    console.log('[Report] Midnight snapshot generated:', new Date().toISOString());
  } catch (err) {
    console.error('[Report] Midnight snapshot failed:', err.message);
  }
});

// GET /api/reports/live/all-teams
export const getAllTeamsLiveReport = async (req, res) => {
  try {
    let latest = await Report.findOne({ type: 'overall' }).sort('-createdAt').lean();

    if (!latest) {
      latest = await generateAllTeamsSnapshot();
    }

    res.json({
      success: true,
      generatedAt: latest.createdAt,
      data: latest.data?.teams || []
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/reports/live/all-teams/refresh — manual on-demand snapshot
export const refreshAllTeamsLiveReport = async (req, res) => {
  try {
    const report = await generateAllTeamsSnapshot();
    res.json({ success: true, generatedAt: report.createdAt, data: report.data?.teams || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// हेल्पर फंक्शन्स
async function getTeamReportData(teamId) {
  const interns = await Intern.find({ team: teamId }).populate('team', 'name').lean();
  return interns.map(i => ({
    Name: getInternName(i),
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
}