<<<<<<< HEAD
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

=======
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

>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
export default router;