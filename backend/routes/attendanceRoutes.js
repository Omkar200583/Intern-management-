import express from 'express';
import { getRoster, saveAttendance, exportPDF, exportExcel, getInternAttendance } from '../controllers/attendanceController.js';

const router = express.Router();

router.get('/roster', getRoster);
router.get('/intern/:internId', getInternAttendance);
router.post('/', saveAttendance);
router.get('/export/pdf', exportPDF);
router.get('/export/excel', exportExcel);

export default router;