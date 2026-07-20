import Intern from '../models/Intern.js';
import Attendance from '../models/Attendance.js';
import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';

// Helper to get start and end of day
const getDayRange = (dateStr) => {
    const date = new Date(dateStr);
    const start = new Date(date.setHours(0, 0, 0, 0));
    const end = new Date(date.setHours(23, 59, 59, 999));
    return { start, end };
};

// @desc    Get roster for a specific date
export const getRoster = async (req, res) => {
    try {
        const { date } = req.query;
        const targetDate = date || new Date().toISOString().split('T')[0];
        const { start, end } = getDayRange(targetDate);

        const interns = await Intern.find({ status: 'active' })
            .select('fullName email photo designation team status');

        let attendance = await Attendance.findOne({
            meetingDate: { $gte: start, $lte: end }
        });

        if (!attendance) {
            attendance = { meetingDate: start, records: [] };
        }

        res.status(200).json({
            success: true,
            data: { interns, attendance }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Save or Update Attendance
export const saveAttendance = async (req, res) => {
    try {
        const { date, records } = req.body;
        const { start, end } = getDayRange(date);

        let attendanceDoc = await Attendance.findOne({
            meetingDate: { $gte: start, $lte: end }
        });

        if (attendanceDoc) {
            attendanceDoc.records = records;
            await attendanceDoc.save();
        } else {
            attendanceDoc = await Attendance.create({
                meetingDate: start,
                records
            });
        }

        res.status(200).json({
            success: true,
            data: attendanceDoc
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// @desc    Export Attendance to PDF
export const exportPDF = async (req, res) => {
    try {
        const { date } = req.query;
        const { start, end } = getDayRange(date);

        const attendance = await Attendance.findOne({
            meetingDate: { $gte: start, $lte: end }
        }).populate('records.intern', 'fullName designation team');

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=attendance_${date}.pdf`);

        const doc = new PDFDocument();
        doc.pipe(res);

        doc.fontSize(20).text('Attendance Report', { align: 'center' });
        doc.moveDown();
        doc.fontSize(14).text(`Date: ${new Date(date).toLocaleDateString()}`);
        doc.moveDown();

        if (attendance && attendance.records.length > 0) {
            attendance.records.forEach((record, index) => {
                const name = record.intern?.fullName || 'Unknown';
                const team = record.intern?.team || 'N/A';
                const status = record.isPresent ? 'Present' : 'Absent';
                doc.fontSize(12).text(`${index + 1}. ${name} (${team}) - ${status}`);
            });
        } else {
            doc.text('No attendance records found for this date.');
        }

        doc.end();
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Export Attendance to Excel
export const exportExcel = async (req, res) => {
    try {
        const { date } = req.query;
        const { start, end } = getDayRange(date);

        const attendance = await Attendance.findOne({
            meetingDate: { $gte: start, $lte: end }
        }).populate('records.intern', 'fullName designation team');

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Attendance');

        worksheet.columns = [
            { header: 'Sr. No.', key: 'sr', width: 10 },
            { header: 'Name', key: 'name', width: 30 },
            { header: 'Designation', key: 'designation', width: 20 },
            { header: 'Team', key: 'team', width: 20 },
            { header: 'Status', key: 'status', width: 15 },
            { header: 'Remark', key: 'remark', width: 25 }
        ];

        worksheet.getRow(1).font = { bold: true };

        if (attendance && attendance.records.length > 0) {
            attendance.records.forEach((record, index) => {
                worksheet.addRow({
                    sr: index + 1,
                    name: record.intern?.fullName || 'Unknown',
                    designation: record.intern?.designation || 'N/A',
                    team: record.intern?.team || 'N/A',
                    status: record.isPresent ? 'Present' : 'Absent',
                    remark: record.remark || ''
                });
            });
        } else {
            worksheet.addRow({ name: 'No records found' });
        }

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=attendance_${date}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};


// ✅ Add this to attendanceController.js (alongside getRoster, saveAttendance, etc.)
// Route to add in your attendance routes file:
//   router.get('/attendance/intern/:internId', getInternAttendance);

// @desc    Get full attendance history for a single intern (all dates)
export const getInternAttendance = async (req, res) => {
    try {
        const { internId } = req.params;

        // Find every Attendance document (one per meeting/day) where this
        // intern has a record, most recent date first.
        const attendanceDocs = await Attendance.find({
            'records.intern': internId
        }).sort({ meetingDate: -1 });

        const records = attendanceDocs.map((doc) => {
            const rec = doc.records.find(
                (r) => (r.intern?._id || r.intern)?.toString() === internId
            );
            return {
                date: doc.meetingDate,
                isPresent: rec?.isPresent || false,
                remark: rec?.remark || ''
            };
        });

        const presentDays = records.filter((r) => r.isPresent).length;
        const totalDays = records.length;

        res.status(200).json({
            success: true,
            data: {
                records,
                stats: {
                    totalDays,
                    presentDays,
                    absentDays: totalDays - presentDays,
                    attendancePercentage: totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};