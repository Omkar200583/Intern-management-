<<<<<<< HEAD
import PDFDocument from 'pdfkit';

export const generatePDF = async (reportData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        bufferPages: true
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Title
      doc.fontSize(20).font('Helvetica-Bold').text(reportData.title, { align: 'center' });
      doc.fontSize(10).font('Helvetica').text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, {
        align: 'center'
      });
      doc.moveDown();

      // Info Table
      if (reportData.info && reportData.info.length > 0) {
        doc.fontSize(12).font('Helvetica-Bold').text('Information', { underline: true });
        doc.moveDown(0.5);

        const tableData = {
          headers: reportData.info.length > 0 ? ['Field', 'Value'] : [],
          rows: reportData.info
        };

        drawTable(doc, 50, doc.y, tableData, 400, 25);
        doc.moveDown(2);
      }

      // Main Table
      if (reportData.tableHeaders && reportData.tableRows) {
        doc.fontSize(12).font('Helvetica-Bold').text('Details', { underline: true });
        doc.moveDown(0.5);

        const tableData = {
          headers: reportData.tableHeaders,
          rows: reportData.tableRows
        };

        drawTable(doc, 50, doc.y, tableData, 700, 20);
      }

      // Footer
      const pages = doc.bufferedPageRange().count;
      for (let i = 0; i < pages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).text(
          `Page ${i + 1} of ${pages}`,
          50,
          doc.page.height - 30,
          { align: 'center' }
        );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// टीम रिपोर्ट के लिए विशेष PDF
export const generateTeamPDF = async (teamName, interns, updates) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        bufferPages: true
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Header
      doc.fontSize(18).font('Helvetica-Bold').text(teamName, { align: 'center' });
      doc.fontSize(14).font('Helvetica').text('Team Performance Report', { align: 'center' });
      doc.fontSize(10).text(`${new Date().toLocaleDateString('en-IN')}`, { align: 'center' });
      doc.moveDown(1.5);

      // Summary Section
      const completedTasks = updates.filter(u => u.status === 'completed').length;
      const pendingTasks = updates.filter(u => u.status !== 'completed').length;
      const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
      const avgPerformance = interns.length > 0
        ? Math.round(interns.reduce((s, i) => s + (i.performanceScore || 0), 0) / interns.length)
        : 0;

      doc.fontSize(12).font('Helvetica-Bold').text('Summary', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Total Interns: ${interns.length}`, 50);
      doc.text(`Active Interns: ${interns.filter(i => i.status === 'active').length}`, 50);
      doc.text(`Total Updates: ${updates.length}`, 50);
      doc.text(`Completed Tasks: ${completedTasks}`, 50);
      doc.text(`Pending Tasks: ${pendingTasks}`, 50);
      doc.text(`Total Hours Worked: ${totalHours}`, 50);
      doc.text(`Average Performance: ${avgPerformance}%`, 50);
      doc.moveDown(1.5);

      // Interns Table
      doc.fontSize(12).font('Helvetica-Bold').text('Team Members', { underline: true });
      doc.moveDown(0.5);

      const internTableData = {
        headers: ['Name', 'Email', 'Status', 'Performance'],
        rows: interns.map(i => [
          i.fullName,
          i.email,
          i.status,
          (i.performanceScore || 0) + '%'
        ])
      };

      drawTable(doc, 40, doc.y, internTableData, 720, 20);

      // Footer
      const pages = doc.bufferedPageRange().count;
      for (let i = 0; i < pages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).text(
          `Page ${i + 1} of ${pages}`,
          40,
          doc.page.height - 30,
          { align: 'center' }
        );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// इंटर्न रिपोर्ट के लिए विशेष PDF
export const generateInternPDF = async (intern, updates) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        bufferPages: true
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Header
      doc.fontSize(18).font('Helvetica-Bold').text(intern.fullName, { align: 'center' });
      doc.fontSize(14).font('Helvetica').text('Performance Report', { align: 'center' });
      doc.fontSize(10).text(`${new Date().toLocaleDateString('en-IN')}`, { align: 'center' });
      doc.moveDown(1.5);

      // Personal Info
      doc.fontSize(12).font('Helvetica-Bold').text('Personal Information', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Email: ${intern.email}`, 50);
      doc.text(`Phone: ${intern.phone || '-'}`, 50);
      doc.text(`College: ${intern.college || '-'}`, 50);
      doc.text(`Team: ${intern.team?.name || '-'}`, 50);
      doc.text(`Designation: ${intern.designation || 'Intern'}`, 50);
      doc.text(`Status: ${intern.status}`, 50);
      doc.moveDown(1);

      // Statistics
      const completedTasks = updates.filter(u => u.status === 'completed').length;
      const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
      const daysSinceJoining = Math.max(1, Math.ceil((Date.now() - new Date(intern.joiningDate)) / (1000 * 60 * 60 * 24)));

      doc.fontSize(12).font('Helvetica-Bold').text('Performance Metrics', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Total Updates: ${updates.length}`, 50);
      doc.text(`Completed Tasks: ${completedTasks}`, 50);
      doc.text(`Total Hours Worked: ${totalHours}`, 50);
      doc.text(`Performance Score: ${(intern.performanceScore || 0)}%`, 50);
      doc.text(`Attendance: ${(intern.attendance || 0)}%`, 50);
      doc.text(`Avg Hours/Day: ${(totalHours / daysSinceJoining).toFixed(1)}`, 50);
      doc.moveDown(1.5);

      // Recent Updates Table
      doc.fontSize(12).font('Helvetica-Bold').text('Recent Updates', { underline: true });
      doc.moveDown(0.5);

      const updateTableData = {
        headers: ['Date', 'Task', 'Hours', 'Status'],
        rows: updates.slice(0, 15).map(u => [
          new Date(u.date).toLocaleDateString('en-IN'),
          (u.task || u.description || '-').substring(0, 20),
          String(u.hoursWorked || 0),
          u.status
        ])
      };

      drawTable(doc, 40, doc.y, updateTableData, 720, 18);

      // Footer
      const pages = doc.bufferedPageRange().count;
      for (let i = 0; i < pages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).text(
          `Page ${i + 1} of ${pages}`,
          40,
          doc.page.height - 30,
          { align: 'center' }
        );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// Helper function to draw table
function drawTable(doc, x, y, table, width, rowHeight) {
  const cellPadding = 5;
  const headers = table.headers;
  const rows = table.rows;

  // Calculate column widths
  const colWidth = width / headers.length;

  // Draw headers
  doc.font('Helvetica-Bold').fontSize(9);
  headers.forEach((header, i) => {
    doc.rect(x + i * colWidth, y, colWidth, rowHeight).stroke();
    doc.text(header, x + i * colWidth + cellPadding, y + cellPadding, {
      width: colWidth - 2 * cellPadding,
      height: rowHeight - 2 * cellPadding,
      align: 'left',
      valign: 'center'
    });
  });

  // Draw rows
  doc.font('Helvetica').fontSize(8);
  let currentY = y + rowHeight;

  rows.forEach((row, rowIndex) => {
    // Check if need new page
    if (currentY + rowHeight > doc.page.height - 50) {
      doc.addPage();
      currentY = 50;
    }

    row.forEach((cell, i) => {
      doc.rect(x + i * colWidth, currentY, colWidth, rowHeight).stroke();
      doc.text(String(cell).substring(0, 20), x + i * colWidth + cellPadding, currentY + cellPadding, {
        width: colWidth - 2 * cellPadding,
        height: rowHeight - 2 * cellPadding,
        align: 'left',
        valign: 'center'
      });
    });

    currentY += rowHeight;
  });
=======
import PDFDocument from 'pdfkit';

export const generatePDF = async (reportData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 50,
        bufferPages: true
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Title
      doc.fontSize(20).font('Helvetica-Bold').text(reportData.title, { align: 'center' });
      doc.fontSize(10).font('Helvetica').text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, {
        align: 'center'
      });
      doc.moveDown();

      // Info Table
      if (reportData.info && reportData.info.length > 0) {
        doc.fontSize(12).font('Helvetica-Bold').text('Information', { underline: true });
        doc.moveDown(0.5);

        const tableData = {
          headers: reportData.info.length > 0 ? ['Field', 'Value'] : [],
          rows: reportData.info
        };

        drawTable(doc, 50, doc.y, tableData, 400, 25);
        doc.moveDown(2);
      }

      // Main Table
      if (reportData.tableHeaders && reportData.tableRows) {
        doc.fontSize(12).font('Helvetica-Bold').text('Details', { underline: true });
        doc.moveDown(0.5);

        const tableData = {
          headers: reportData.tableHeaders,
          rows: reportData.tableRows
        };

        drawTable(doc, 50, doc.y, tableData, 700, 20);
      }

      // Footer
      const pages = doc.bufferedPageRange().count;
      for (let i = 0; i < pages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).text(
          `Page ${i + 1} of ${pages}`,
          50,
          doc.page.height - 30,
          { align: 'center' }
        );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// टीम रिपोर्ट के लिए विशेष PDF
export const generateTeamPDF = async (teamName, interns, updates) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        bufferPages: true
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Header
      doc.fontSize(18).font('Helvetica-Bold').text(teamName, { align: 'center' });
      doc.fontSize(14).font('Helvetica').text('Team Performance Report', { align: 'center' });
      doc.fontSize(10).text(`${new Date().toLocaleDateString('en-IN')}`, { align: 'center' });
      doc.moveDown(1.5);

      // Summary Section
      const completedTasks = updates.filter(u => u.status === 'completed').length;
      const pendingTasks = updates.filter(u => u.status !== 'completed').length;
      const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
      const avgPerformance = interns.length > 0
        ? Math.round(interns.reduce((s, i) => s + (i.performanceScore || 0), 0) / interns.length)
        : 0;

      doc.fontSize(12).font('Helvetica-Bold').text('Summary', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Total Interns: ${interns.length}`, 50);
      doc.text(`Active Interns: ${interns.filter(i => i.status === 'active').length}`, 50);
      doc.text(`Total Updates: ${updates.length}`, 50);
      doc.text(`Completed Tasks: ${completedTasks}`, 50);
      doc.text(`Pending Tasks: ${pendingTasks}`, 50);
      doc.text(`Total Hours Worked: ${totalHours}`, 50);
      doc.text(`Average Performance: ${avgPerformance}%`, 50);
      doc.moveDown(1.5);

      // Interns Table
      doc.fontSize(12).font('Helvetica-Bold').text('Team Members', { underline: true });
      doc.moveDown(0.5);

      const internTableData = {
        headers: ['Name', 'Email', 'Status', 'Performance'],
        rows: interns.map(i => [
          i.fullName,
          i.email,
          i.status,
          (i.performanceScore || 0) + '%'
        ])
      };

      drawTable(doc, 40, doc.y, internTableData, 720, 20);

      // Footer
      const pages = doc.bufferedPageRange().count;
      for (let i = 0; i < pages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).text(
          `Page ${i + 1} of ${pages}`,
          40,
          doc.page.height - 30,
          { align: 'center' }
        );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// इंटर्न रिपोर्ट के लिए विशेष PDF
export const generateInternPDF = async (intern, updates) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 40,
        bufferPages: true
      });

      const chunks = [];
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Header
      doc.fontSize(18).font('Helvetica-Bold').text(intern.fullName, { align: 'center' });
      doc.fontSize(14).font('Helvetica').text('Performance Report', { align: 'center' });
      doc.fontSize(10).text(`${new Date().toLocaleDateString('en-IN')}`, { align: 'center' });
      doc.moveDown(1.5);

      // Personal Info
      doc.fontSize(12).font('Helvetica-Bold').text('Personal Information', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Email: ${intern.email}`, 50);
      doc.text(`Phone: ${intern.phone || '-'}`, 50);
      doc.text(`College: ${intern.college || '-'}`, 50);
      doc.text(`Team: ${intern.team?.name || '-'}`, 50);
      doc.text(`Designation: ${intern.designation || 'Intern'}`, 50);
      doc.text(`Status: ${intern.status}`, 50);
      doc.moveDown(1);

      // Statistics
      const completedTasks = updates.filter(u => u.status === 'completed').length;
      const totalHours = updates.reduce((sum, u) => sum + (u.hoursWorked || 0), 0);
      const daysSinceJoining = Math.max(1, Math.ceil((Date.now() - new Date(intern.joiningDate)) / (1000 * 60 * 60 * 24)));

      doc.fontSize(12).font('Helvetica-Bold').text('Performance Metrics', { underline: true });
      doc.fontSize(10).font('Helvetica');
      doc.text(`Total Updates: ${updates.length}`, 50);
      doc.text(`Completed Tasks: ${completedTasks}`, 50);
      doc.text(`Total Hours Worked: ${totalHours}`, 50);
      doc.text(`Performance Score: ${(intern.performanceScore || 0)}%`, 50);
      doc.text(`Attendance: ${(intern.attendance || 0)}%`, 50);
      doc.text(`Avg Hours/Day: ${(totalHours / daysSinceJoining).toFixed(1)}`, 50);
      doc.moveDown(1.5);

      // Recent Updates Table
      doc.fontSize(12).font('Helvetica-Bold').text('Recent Updates', { underline: true });
      doc.moveDown(0.5);

      const updateTableData = {
        headers: ['Date', 'Task', 'Hours', 'Status'],
        rows: updates.slice(0, 15).map(u => [
          new Date(u.date).toLocaleDateString('en-IN'),
          (u.task || u.description || '-').substring(0, 20),
          String(u.hoursWorked || 0),
          u.status
        ])
      };

      drawTable(doc, 40, doc.y, updateTableData, 720, 18);

      // Footer
      const pages = doc.bufferedPageRange().count;
      for (let i = 0; i < pages; i++) {
        doc.switchToPage(i);
        doc.fontSize(8).text(
          `Page ${i + 1} of ${pages}`,
          40,
          doc.page.height - 30,
          { align: 'center' }
        );
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

// Helper function to draw table
function drawTable(doc, x, y, table, width, rowHeight) {
  const cellPadding = 5;
  const headers = table.headers;
  const rows = table.rows;

  // Calculate column widths
  const colWidth = width / headers.length;

  // Draw headers
  doc.font('Helvetica-Bold').fontSize(9);
  headers.forEach((header, i) => {
    doc.rect(x + i * colWidth, y, colWidth, rowHeight).stroke();
    doc.text(header, x + i * colWidth + cellPadding, y + cellPadding, {
      width: colWidth - 2 * cellPadding,
      height: rowHeight - 2 * cellPadding,
      align: 'left',
      valign: 'center'
    });
  });

  // Draw rows
  doc.font('Helvetica').fontSize(8);
  let currentY = y + rowHeight;

  rows.forEach((row, rowIndex) => {
    // Check if need new page
    if (currentY + rowHeight > doc.page.height - 50) {
      doc.addPage();
      currentY = 50;
    }

    row.forEach((cell, i) => {
      doc.rect(x + i * colWidth, currentY, colWidth, rowHeight).stroke();
      doc.text(String(cell).substring(0, 20), x + i * colWidth + cellPadding, currentY + cellPadding, {
        width: colWidth - 2 * cellPadding,
        height: rowHeight - 2 * cellPadding,
        align: 'left',
        valign: 'center'
      });
    });

    currentY += rowHeight;
  });
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}