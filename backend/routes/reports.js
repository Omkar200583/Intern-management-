import express from 'express';
import {
  getTeamReport, getInternReport, getWeeklyReport, getMonthlyReport,
  getDashboardStats, exportExcel, exportPDF
} from '../controllers/reportController.js';

const router = express.Router();

router.get('/dashboard', getDashboardStats);
router.get('/team/:teamId', getTeamReport);
router.get('/intern/:internId', getInternReport);
router.get('/weekly', getWeeklyReport);
router.get('/monthly', getMonthlyReport);
router.get('/export/excel', exportExcel);
router.get('/export/pdf', exportPDF);

export default router;