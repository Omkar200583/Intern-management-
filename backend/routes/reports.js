import express from 'express';
import {
  getTeamReport, getInternReport, getWeeklyReport, getMonthlyReport,
  getDashboardStats, exportExcel, exportPDF, exportAllTeamsPDF, exportAllTeamsSinglePDF,
  getAllTeamsLiveReport, refreshAllTeamsLiveReport
} from '../controllers/reportController.js';

const router = express.Router();

router.get('/dashboard', getDashboardStats);
router.get('/team/:teamId', getTeamReport);
router.get('/intern/:internId', getInternReport);
router.get('/weekly', getWeeklyReport);
router.get('/monthly', getMonthlyReport);
router.get('/export/excel', exportExcel);
router.get('/export/pdf', exportPDF);
router.get('/export/all-teams-pdf', exportAllTeamsPDF);
router.get('/export/all-teams-pdf-single', exportAllTeamsSinglePDF);
router.get('/live/all-teams', getAllTeamsLiveReport);
router.post('/live/all-teams/refresh', refreshAllTeamsLiveReport);

export default router;