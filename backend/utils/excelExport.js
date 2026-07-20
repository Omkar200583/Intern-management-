<<<<<<< HEAD
import ExcelJS from 'exceljs';

export const generateExcel = async (data, sheetName = 'Report') => {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    if (data.length === 0) {
      worksheet.addRow(['No data available']);
      const buffer = await workbook.xlsx.writeBuffer();
      return buffer;
    }

    // Header से columns निकालो
    const headers = Object.keys(data[0]);
    worksheet.columns = headers.map(h => ({
      header: h,
      key: h,
      width: 20
    }));

    // Header स्टाइल
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F46E5' }
    };
    headerRow.alignment = { horizontal: 'center', vertical: 'center' };

    // Data add करो
    data.forEach((item, index) => {
      const row = worksheet.addRow(item);
      
      // Alternate row color
      if ((index + 1) % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF3F4F6' }
        };
      }
      
      // Borders
      row.eachCell(cell => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
        };
      });
    });

    // Auto-adjust column width
    worksheet.columns.forEach(column => {
      let maxLength = column.header ? column.header.length : 10;
      column.values?.forEach(value => {
        if (value) {
          const cellLength = String(value).length;
          if (cellLength > maxLength) maxLength = cellLength;
        }
      });
      column.width = Math.min(maxLength + 2, 50);
    });

    // Freeze first row
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  } catch (error) {
    console.error('Excel generation error:', error);
    throw error;
  }
};

// विशेष: Team Report के लिए
export const generateTeamExcel = async (teamName, interns, updates) => {
  const workbook = new ExcelJS.Workbook();

  // Sheet 1: Summary
  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 25 },
    { header: 'Value', key: 'value', width: 20 }
  ];

  const completedTasks = updates.filter(u => u.status === 'completed').length;
  const pendingTasks = updates.filter(u => u.status !== 'completed').length;
  const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

  summarySheet.addRows([
    { metric: 'Team Name', value: teamName },
    { metric: 'Total Interns', value: interns.length },
    { metric: 'Active Interns', value: interns.filter(i => i.status === 'active').length },
    { metric: 'Total Updates', value: updates.length },
    { metric: 'Completed Tasks', value: completedTasks },
    { metric: 'Pending Tasks', value: pendingTasks },
    { metric: 'Total Hours Worked', value: totalHours },
    { metric: 'Average Performance', value: interns.length > 0 ? Math.round(interns.reduce((s, i) => s + (i.performanceScore || 0), 0) / interns.length) + '%' : '0%' }
  ]);

  // Sheet 2: Interns
  const internsSheet = workbook.addWorksheet('Interns');
  internsSheet.columns = [
    { header: 'Name', key: 'fullName', width: 20 },
    { header: 'Email', key: 'email', width: 25 },
    { header: 'Phone', key: 'phone', width: 15 },
    { header: 'College', key: 'college', width: 20 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Performance', key: 'performanceScore', width: 12 },
    { header: 'Attendance', key: 'attendance', width: 12 }
  ];

  interns.forEach(intern => {
    internsSheet.addRow({
      fullName: intern.fullName,
      email: intern.email,
      phone: intern.phone || '-',
      college: intern.college || '-',
      status: intern.status,
      performanceScore: (intern.performanceScore || 0) + '%',
      attendance: (intern.attendance || 0) + '%'
    });
  });

  // Sheet 3: Daily Updates
  const updatesSheet = workbook.addWorksheet('Daily Updates');
  updatesSheet.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Intern', key: 'internName', width: 20 },
    { header: 'Project', key: 'projectName', width: 20 },
    { header: 'Task', key: 'task', width: 25 },
    { header: 'Hours', key: 'hours', width: 8 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Priority', key: 'priority', width: 10 }
  ];

  updates.forEach(update => {
    updatesSheet.addRow({
      date: new Date(update.date).toLocaleDateString('en-IN'),
      internName: update.intern?.fullName || '-',
      projectName: update.project?.name || '-',
      task: update.task || update.module || '-',
      hours: update.hoursWorked || 0,
      status: update.status,
      priority: update.priority || 'medium'
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

// विशेष: Intern Report के लिए
export const generateInternExcel = async (intern, updates) => {
  const workbook = new ExcelJS.Workbook();

  // Sheet 1: Profile
  const profileSheet = workbook.addWorksheet('Profile');
  profileSheet.columns = [
    { header: 'Field', key: 'field', width: 20 },
    { header: 'Value', key: 'value', width: 40 }
  ];

  const completedTasks = updates.filter(u => u.status === 'completed').length;
  const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
  const daysSinceJoining = Math.max(1, Math.ceil((Date.now() - new Date(intern.joiningDate)) / (1000 * 60 * 60 * 24)));

  profileSheet.addRows([
    { field: 'Name', value: intern.fullName },
    { field: 'Email', value: intern.email },
    { field: 'Phone', value: intern.phone || '-' },
    { field: 'College', value: intern.college || '-' },
    { field: 'Team', value: intern.team?.name || '-' },
    { field: 'Designation', value: intern.designation || 'Intern' },
    { field: 'Joining Date', value: new Date(intern.joiningDate).toLocaleDateString('en-IN') },
    { field: 'End Date', value: intern.endDate ? new Date(intern.endDate).toLocaleDateString('en-IN') : '-' },
    { field: 'Status', value: intern.status },
    { field: 'Performance Score', value: (intern.performanceScore || 0) + '%' },
    { field: 'Attendance', value: (intern.attendance || 0) + '%' },
    { field: 'Total Updates', value: updates.length },
    { field: 'Completed Tasks', value: completedTasks },
    { field: 'Total Hours Worked', value: totalHours },
    { field: 'Days Since Joining', value: daysSinceJoining },
    { field: 'Avg Hours Per Day', value: (totalHours / daysSinceJoining).toFixed(1) }
  ]);

  // Sheet 2: Daily Updates
  const updatesSheet = workbook.addWorksheet('Daily Updates');
  updatesSheet.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Project', key: 'project', width: 20 },
    { header: 'Module', key: 'module', width: 15 },
    { header: 'Task', key: 'task', width: 25 },
    { header: 'Description', key: 'description', width: 35 },
    { header: 'Hours', key: 'hours', width: 8 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Priority', key: 'priority', width: 10 },
    { header: 'Remarks', key: 'remarks', width: 20 }
  ];

  updates.forEach(update => {
    updatesSheet.addRow({
      date: new Date(update.date).toLocaleDateString('en-IN'),
      project: update.project?.name || '-',
      module: update.module || '-',
      task: update.task || '-',
      description: update.description || '-',
      hours: update.hoursWorked || 0,
      status: update.status,
      priority: update.priority || 'medium',
      remarks: update.remarks || '-'
    });
  });

  // Sheet 3: Skills
  if (intern.skills && intern.skills.length > 0) {
    const skillsSheet = workbook.addWorksheet('Skills');
    skillsSheet.columns = [{ header: 'Skill', key: 'skill', width: 25 }];
    intern.skills.forEach(skill => {
      skillsSheet.addRow({ skill });
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
=======
import ExcelJS from 'exceljs';

export const generateExcel = async (data, sheetName = 'Report') => {
  try {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(sheetName);

    if (data.length === 0) {
      worksheet.addRow(['No data available']);
      const buffer = await workbook.xlsx.writeBuffer();
      return buffer;
    }

    // Header से columns निकालो
    const headers = Object.keys(data[0]);
    worksheet.columns = headers.map(h => ({
      header: h,
      key: h,
      width: 20
    }));

    // Header स्टाइल
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F46E5' }
    };
    headerRow.alignment = { horizontal: 'center', vertical: 'center' };

    // Data add करो
    data.forEach((item, index) => {
      const row = worksheet.addRow(item);
      
      // Alternate row color
      if ((index + 1) % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF3F4F6' }
        };
      }
      
      // Borders
      row.eachCell(cell => {
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
          right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
        };
      });
    });

    // Auto-adjust column width
    worksheet.columns.forEach(column => {
      let maxLength = column.header ? column.header.length : 10;
      column.values?.forEach(value => {
        if (value) {
          const cellLength = String(value).length;
          if (cellLength > maxLength) maxLength = cellLength;
        }
      });
      column.width = Math.min(maxLength + 2, 50);
    });

    // Freeze first row
    worksheet.views = [{ state: 'frozen', ySplit: 1 }];

    const buffer = await workbook.xlsx.writeBuffer();
    return buffer;
  } catch (error) {
    console.error('Excel generation error:', error);
    throw error;
  }
};

// विशेष: Team Report के लिए
export const generateTeamExcel = async (teamName, interns, updates) => {
  const workbook = new ExcelJS.Workbook();

  // Sheet 1: Summary
  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.columns = [
    { header: 'Metric', key: 'metric', width: 25 },
    { header: 'Value', key: 'value', width: 20 }
  ];

  const completedTasks = updates.filter(u => u.status === 'completed').length;
  const pendingTasks = updates.filter(u => u.status !== 'completed').length;
  const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);

  summarySheet.addRows([
    { metric: 'Team Name', value: teamName },
    { metric: 'Total Interns', value: interns.length },
    { metric: 'Active Interns', value: interns.filter(i => i.status === 'active').length },
    { metric: 'Total Updates', value: updates.length },
    { metric: 'Completed Tasks', value: completedTasks },
    { metric: 'Pending Tasks', value: pendingTasks },
    { metric: 'Total Hours Worked', value: totalHours },
    { metric: 'Average Performance', value: interns.length > 0 ? Math.round(interns.reduce((s, i) => s + (i.performanceScore || 0), 0) / interns.length) + '%' : '0%' }
  ]);

  // Sheet 2: Interns
  const internsSheet = workbook.addWorksheet('Interns');
  internsSheet.columns = [
    { header: 'Name', key: 'fullName', width: 20 },
    { header: 'Email', key: 'email', width: 25 },
    { header: 'Phone', key: 'phone', width: 15 },
    { header: 'College', key: 'college', width: 20 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Performance', key: 'performanceScore', width: 12 },
    { header: 'Attendance', key: 'attendance', width: 12 }
  ];

  interns.forEach(intern => {
    internsSheet.addRow({
      fullName: intern.fullName,
      email: intern.email,
      phone: intern.phone || '-',
      college: intern.college || '-',
      status: intern.status,
      performanceScore: (intern.performanceScore || 0) + '%',
      attendance: (intern.attendance || 0) + '%'
    });
  });

  // Sheet 3: Daily Updates
  const updatesSheet = workbook.addWorksheet('Daily Updates');
  updatesSheet.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Intern', key: 'internName', width: 20 },
    { header: 'Project', key: 'projectName', width: 20 },
    { header: 'Task', key: 'task', width: 25 },
    { header: 'Hours', key: 'hours', width: 8 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Priority', key: 'priority', width: 10 }
  ];

  updates.forEach(update => {
    updatesSheet.addRow({
      date: new Date(update.date).toLocaleDateString('en-IN'),
      internName: update.intern?.fullName || '-',
      projectName: update.project?.name || '-',
      task: update.task || update.module || '-',
      hours: update.hoursWorked || 0,
      status: update.status,
      priority: update.priority || 'medium'
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};

// विशेष: Intern Report के लिए
export const generateInternExcel = async (intern, updates) => {
  const workbook = new ExcelJS.Workbook();

  // Sheet 1: Profile
  const profileSheet = workbook.addWorksheet('Profile');
  profileSheet.columns = [
    { header: 'Field', key: 'field', width: 20 },
    { header: 'Value', key: 'value', width: 40 }
  ];

  const completedTasks = updates.filter(u => u.status === 'completed').length;
  const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
  const daysSinceJoining = Math.max(1, Math.ceil((Date.now() - new Date(intern.joiningDate)) / (1000 * 60 * 60 * 24)));

  profileSheet.addRows([
    { field: 'Name', value: intern.fullName },
    { field: 'Email', value: intern.email },
    { field: 'Phone', value: intern.phone || '-' },
    { field: 'College', value: intern.college || '-' },
    { field: 'Team', value: intern.team?.name || '-' },
    { field: 'Designation', value: intern.designation || 'Intern' },
    { field: 'Joining Date', value: new Date(intern.joiningDate).toLocaleDateString('en-IN') },
    { field: 'End Date', value: intern.endDate ? new Date(intern.endDate).toLocaleDateString('en-IN') : '-' },
    { field: 'Status', value: intern.status },
    { field: 'Performance Score', value: (intern.performanceScore || 0) + '%' },
    { field: 'Attendance', value: (intern.attendance || 0) + '%' },
    { field: 'Total Updates', value: updates.length },
    { field: 'Completed Tasks', value: completedTasks },
    { field: 'Total Hours Worked', value: totalHours },
    { field: 'Days Since Joining', value: daysSinceJoining },
    { field: 'Avg Hours Per Day', value: (totalHours / daysSinceJoining).toFixed(1) }
  ]);

  // Sheet 2: Daily Updates
  const updatesSheet = workbook.addWorksheet('Daily Updates');
  updatesSheet.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Project', key: 'project', width: 20 },
    { header: 'Module', key: 'module', width: 15 },
    { header: 'Task', key: 'task', width: 25 },
    { header: 'Description', key: 'description', width: 35 },
    { header: 'Hours', key: 'hours', width: 8 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Priority', key: 'priority', width: 10 },
    { header: 'Remarks', key: 'remarks', width: 20 }
  ];

  updates.forEach(update => {
    updatesSheet.addRow({
      date: new Date(update.date).toLocaleDateString('en-IN'),
      project: update.project?.name || '-',
      module: update.module || '-',
      task: update.task || '-',
      description: update.description || '-',
      hours: update.hoursWorked || 0,
      status: update.status,
      priority: update.priority || 'medium',
      remarks: update.remarks || '-'
    });
  });

  // Sheet 3: Skills
  if (intern.skills && intern.skills.length > 0) {
    const skillsSheet = workbook.addWorksheet('Skills');
    skillsSheet.columns = [{ header: 'Skill', key: 'skill', width: 25 }];
    intern.skills.forEach(skill => {
      skillsSheet.addRow({ skill });
    });
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
};